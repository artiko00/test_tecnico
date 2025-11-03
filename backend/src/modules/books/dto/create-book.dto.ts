import { IsNotEmpty, IsString, IsNumber, IsBoolean, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateBookDto {
  @ApiProperty({
    example: 'Cien años de soledad',
    description: 'Título del libro',
  })
  @IsString()
  @IsNotEmpty()
  titulo: string;

  @ApiProperty({
    example: 'Gabriel García Márquez',
    description: 'Autor del libro',
  })
  @IsString()
  @IsNotEmpty()
  autor: string;

  @ApiProperty({
    example: 'Editorial Sudamericana',
    description: 'Editorial del libro',
  })
  @IsString()
  @IsNotEmpty()
  editorial: string;

  @ApiProperty({
    example: 15990,
    description: 'Precio del libro en pesos',
    minimum: 0,
  })
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  precio: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Disponibilidad del libro',
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  disponibilidad?: boolean;

  @ApiProperty({
    example: 'Ficción',
    description: 'Género del libro',
  })
  @IsString()
  @IsNotEmpty()
  genero: string;

  @ApiPropertyOptional({
    example: 'https://example.com/imagen.jpg',
    description: 'URL de la imagen del libro',
  })
  @IsString()
  @IsOptional()
  imagen_url?: string;
}
