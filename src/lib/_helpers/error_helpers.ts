/* eslint-disable @typescript-eslint/no-explicit-any */
export function getErrorMessageHelper (error: any): string {
    if (typeof error?.message === "string") {
        return error.message;
    } 
    return "";
}

export function getErrorStackHelper (error: any): string {
    if (typeof error?.stack === "string") {
        return error.stack;
    } 
    return "";
}