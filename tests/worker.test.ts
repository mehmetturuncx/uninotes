import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from 'vitest';
import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
// @ts-ignore
import pdfParse from 'pdf-parse';

let db: any;
let redisConnection: IORedis;
let ocrQueue: Queue;
let worker: Worker;

// PDF Parse mock
const VALID_PDF_TEXT = 'Bu bir universite ders notu icerigidir ve gayet okunakli bir metindir.';
export const getTextMock = vi.fn().mockResolvedValue({ text: VALID_PDF_TEXT });
export const destroyMock = vi.fn().mockResolvedValue(undefined);

export const extractTextFromImageMock = vi.fn().mockResolvedValue('Fallback Gemini Vision extracted text');
export const tesseractExtractMock = vi.fn().mockResolvedValue({
  text: 'Yeterince uzun ve net okunabilen Türkçe ders notu fotoğraf metni.',
  confidence: 88
});
export const getFileMock = vi.fn().mockResolvedValue(Buffer.from('mock pdf buffer'));

vi.mock('../src/services/ai/gemini.service', () => ({
  extractTextFromImage: (...args: any[]) => extractTextFromImageMock(...args),
  summarizeText: vi.fn()
}));

vi.mock('../src/services/ocr/tesseract.provider', () => ({
  TesseractOcrProvider: class {
    extractText = tesseractExtractMock;
  },
  terminateTesseract: vi.fn()
}));

vi.mock('../src/services/s3.service', () => ({
  getFile: (...args: any[]) => getFileMock(...args),
  uploadFile: vi.fn(),
  deleteFile: vi.fn()
}));

vi.mock('pdf-parse', () => ({
  PDFParse: class {
    getText = getTextMock;
    destroy = destroyMock;
  }
}));


describe('Worker Seam: OCR Processor', () => {
  beforeAll(async () => {
    db = (await import('../src/prisma/db')).db;
    
    redisConnection = new IORedis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      maxRetriesPerRequest: null
    });

    ocrQueue = new Queue('ocr-queue', { connection: redisConnection });
  });

  afterAll(async () => {
    if (worker) await worker.close();
    await ocrQueue.close();
    await redisConnection.quit();
  });

  beforeEach(async () => {
    if (worker) {
      await worker.close();
    }
    await db.orm.public.Document.where({}).delete();
    await db.orm.public.User.where({}).delete();
    
    await ocrQueue.obliterate({ force: true });
    vi.clearAllMocks();
    getFileMock.mockResolvedValue(Buffer.from('mock pdf buffer'));
    getTextMock.mockResolvedValue({ text: VALID_PDF_TEXT });
    extractTextFromImageMock.mockResolvedValue('Fallback Gemini Vision extracted text');
    tesseractExtractMock.mockResolvedValue({
      text: 'Yeterince uzun ve net okunabilen Türkçe ders notu fotoğraf metni.',
      confidence: 88
    });
  });

  it('Başarılı senaryo: PDF parse edilip veritabanı güncellenmeli', async () => {
    const mockUser = await db.orm.public.User.create({
      email: 'worker1@uni.edu',
      password: 'hash'
    });

    const doc = await db.orm.public.Document.create({
      title: 'test.pdf',
      url: 'https://s3/test.pdf',
      hash: 'hash1',
      size: 100,
      mimeType: 'application/pdf',
      userId: mockUser.id,
      status: 'PENDING'
    });

    let startOcrWorker;
    try {
      startOcrWorker = (await import('../src/worker/ocr.worker')).startOcrWorker;
    } catch (err) {
      throw new Error("Kullanıcı henüz src/worker/ocr.worker.ts dosyasını ve startOcrWorker fonksiyonunu oluşturmadı!");
    }

    worker = startOcrWorker(redisConnection);
    
    await ocrQueue.add('ocr-job', {
      documentId: doc.id,
      url: doc.url
    });

    // Worker'ın işi bitirmesi için biraz bekle
    await new Promise(resolve => setTimeout(resolve, 1000));

    const updatedDoc = await db.orm.public.Document.where({ id: doc.id }).first();
    expect(updatedDoc.status).toBe('COMPLETED');
    expect(updatedDoc.textContent).toBe(VALID_PDF_TEXT);
    expect(getFileMock).toHaveBeenCalledWith(doc.url);
    expect(getTextMock).toHaveBeenCalled();
  });

  it('Kalite kapısından geçmeyen (taranmış/kısa) PDF: Gemini Vision fallback ile işlenmeli', async () => {
    const mockUser = await db.orm.public.User.create({
      email: 'worker-fallback@uni.edu',
      password: 'hash'
    });

    const doc = await db.orm.public.Document.create({
      title: 'scanned.pdf',
      url: 'https://s3/scanned.pdf',
      hash: 'hash-fallback',
      size: 100,
      mimeType: 'application/pdf',
      userId: mockUser.id,
      status: 'PENDING'
    });

    // Kalite kapısından geçmeyecek kısa metin
    getTextMock.mockResolvedValueOnce({ text: 'Page 1' });

    let startOcrWorker = (await import('../src/worker/ocr.worker')).startOcrWorker;
    worker = startOcrWorker(redisConnection);

    await ocrQueue.add('ocr-job', {
      documentId: doc.id,
      url: doc.url
    });

    await new Promise(resolve => setTimeout(resolve, 1000));

    const updatedDoc = await db.orm.public.Document.where({ id: doc.id }).first();
    expect(updatedDoc.status).toBe('COMPLETED');
    expect(updatedDoc.textContent).toBe('Fallback Gemini Vision extracted text');
    expect(extractTextFromImageMock).toHaveBeenCalled();
  });

  it('Hata senaryosu: PDF okunamıyorsa 3 denemeden sonra FAILED statüsüne geçmeli', async () => {
    const mockUser = await db.orm.public.User.create({
      email: 'worker2@uni.edu',
      password: 'hash'
    });

    const doc = await db.orm.public.Document.create({
      title: 'error.pdf',
      url: 'https://s3/error.pdf',
      hash: 'hash2',
      size: 100,
      mimeType: 'application/pdf',
      userId: mockUser.id,
      status: 'PENDING'
    });

    getTextMock.mockRejectedValue(new Error('PDF Parse Error'));

    let startOcrWorker;
    try {
      startOcrWorker = (await import('../src/worker/ocr.worker')).startOcrWorker;
    } catch (err) {
      throw new Error("Kullanıcı henüz src/worker/ocr.worker.ts dosyasını ve startOcrWorker fonksiyonunu oluşturmadı!");
    }

    worker = startOcrWorker(redisConnection);
    
    await ocrQueue.add('ocr-job', {
      documentId: doc.id,
      url: doc.url
    }, {
      attempts: 3,
      backoff: { type: 'fixed', delay: 100 }
    });

    // 3 retry x 100ms + işleme süresi için bekle
    await new Promise(resolve => setTimeout(resolve, 1500));

    const updatedDoc = await db.orm.public.Document.where({ id: doc.id }).first();
    expect(updatedDoc.status).toBe('FAILED');
    expect(updatedDoc.textContent).toBeNull();
    // İlk deneme + 3 retry = toplam 4 kez çağrılması beklenir?
    // Wait, BullMQ's "attempts" is the TOTAL number of attempts. So 3 total.
    expect(getTextMock).toHaveBeenCalledTimes(3);
  });

  it('Hata senaryosu: Dosya S3/R2 üzerinden indirilemiyorsa (getFile hatası) 3 denemeden sonra FAILED statüsüne geçmeli', async () => {
    const mockUser = await db.orm.public.User.create({
      email: 'worker-404@uni.edu',
      password: 'hash'
    });

    const doc = await db.orm.public.Document.create({
      title: 'missing.pdf',
      url: 'https://s3/missing.pdf',
      hash: 'hash-missing',
      size: 100,
      mimeType: 'application/pdf',
      userId: mockUser.id,
      status: 'PENDING'
    });

    getFileMock.mockRejectedValue(new Error('NoSuchKey: The specified key does not exist.'));

    let startOcrWorker = (await import('../src/worker/ocr.worker')).startOcrWorker;
    worker = startOcrWorker(redisConnection);

    await ocrQueue.add('ocr-job', {
      documentId: doc.id,
      url: doc.url
    }, {
      attempts: 3,
      backoff: { type: 'fixed', delay: 100 }
    });

    await new Promise(resolve => setTimeout(resolve, 1500));

    const updatedDoc = await db.orm.public.Document.where({ id: doc.id }).first();
    expect(updatedDoc.status).toBe('FAILED');
    expect(updatedDoc.textContent).toBeNull();
    expect(getFileMock).toHaveBeenCalledTimes(3);
  });

  it('Görsel OCR: Tesseract kalite kapısını geçtiğinde Gemini çağrılmadan COMPLETED olmalı', async () => {
    const mockUser = await db.orm.public.User.create({
      email: 'worker-img-ok@uni.edu',
      password: 'hash'
    });

    const doc = await db.orm.public.Document.create({
      title: 'clear-note.jpg',
      url: 'https://s3/clear-note.jpg',
      hash: 'hash-img-ok',
      size: 200,
      mimeType: 'image/jpeg',
      userId: mockUser.id,
      status: 'PENDING'
    });

    const startOcrWorker = (await import('../src/worker/ocr.worker')).startOcrWorker;
    worker = startOcrWorker(redisConnection);

    await ocrQueue.add('ocr-job', {
      documentId: doc.id,
      url: doc.url,
      mimeType: 'image/jpeg'
    });

    await new Promise(resolve => setTimeout(resolve, 1000));

    const updatedDoc = await db.orm.public.Document.where({ id: doc.id }).first();
    expect(updatedDoc.status).toBe('COMPLETED');
    expect(updatedDoc.textContent).toContain('Türkçe ders notu');
    expect(getFileMock).toHaveBeenCalledWith(doc.url);
    expect(tesseractExtractMock).toHaveBeenCalledTimes(1);
    expect(extractTextFromImageMock).not.toHaveBeenCalled();
  });

  it('Görsel OCR: Tesseract kalite kapısından kaldığında Gemini Vision fallback devreye girmeli', async () => {
    const mockUser = await db.orm.public.User.create({
      email: 'worker-img-fallback@uni.edu',
      password: 'hash'
    });

    const doc = await db.orm.public.Document.create({
      title: 'handwritten-note.png',
      url: 'https://s3/handwritten-note.png',
      hash: 'hash-img-fallback',
      size: 200,
      mimeType: 'image/png',
      userId: mockUser.id,
      status: 'PENDING'
    });

    tesseractExtractMock.mockResolvedValueOnce({ text: '???', confidence: 25 });

    const startOcrWorker = (await import('../src/worker/ocr.worker')).startOcrWorker;
    worker = startOcrWorker(redisConnection);

    await ocrQueue.add('ocr-job', {
      documentId: doc.id,
      url: doc.url,
      mimeType: 'image/png'
    });

    await new Promise(resolve => setTimeout(resolve, 1000));

    const updatedDoc = await db.orm.public.Document.where({ id: doc.id }).first();
    expect(updatedDoc.status).toBe('COMPLETED');
    expect(updatedDoc.textContent).toBe('Fallback Gemini Vision extracted text');
    expect(tesseractExtractMock).toHaveBeenCalledTimes(1);
    expect(extractTextFromImageMock).toHaveBeenCalledTimes(1);
  });
});

