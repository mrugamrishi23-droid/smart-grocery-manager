import { IsEmail, IsOptional, IsString, MinLength, IsNumber, Min } from 'class-validator';
export class CredentialsDto { @IsEmail() email: string; @IsString() @MinLength(8) password: string; }
export class RegisterUserDto extends CredentialsDto { @IsString() name: string; }
export class CreateItemDto { @IsString() name: string; @IsOptional() @IsString() category?: string; @IsOptional() @IsNumber() @Min(0) minQty?: number; }
