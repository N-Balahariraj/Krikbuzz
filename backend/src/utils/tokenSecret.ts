export default function  getTokenSecret (token: 'access_token' | 'refresh_token'): string{

    const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET
    const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET

    if(!ACCESS_TOKEN_SECRET || !REFRESH_TOKEN_SECRET ){
      throw new Error("Missing access token secrets");
    }

    if(token == 'access_token') return ACCESS_TOKEN_SECRET;

    return REFRESH_TOKEN_SECRET;
}