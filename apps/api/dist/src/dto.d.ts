export declare class CredentialsDto {
    email: string;
    password: string;
}
export declare class RegisterUserDto extends CredentialsDto {
    name: string;
}
export declare class CreateItemDto {
    name: string;
    category?: string;
    minQty?: number;
}
