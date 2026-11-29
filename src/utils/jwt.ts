export function getJwtSecret():string{
    const jwtSecret = process.env.JWT_SECRET;
    if (jwtSecret) {
         return jwtSecret;
    }
    else {
        throw new Error('JWT_SECRET environment variable is not set!');
    }
}