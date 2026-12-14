export function upload(file:string,options?:{key?:string;operationKey?:string}):Promise<{url:string;publicId:string;revision:number}>
export function appendToNotion(page:string,url:string,token?:string):Promise<unknown>
export function uploadBytes(bytes:Uint8Array,type:string,options?:{key?:string;operationKey?:string}):Promise<{url:string;publicId:string;revision:number}>
export function readyImage(result:unknown):{url:string;publicId:string;revision:number}
