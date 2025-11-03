import { IsOptional, IsString, IsBoolean, IsEnum, IsInt, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class FilterBooksDto {
  @ApiPropertyOptional({
    description: 'Filtrar por género',
    example: 'Ficción',
  })
  @IsOptional()
  @IsString()
  genero?: string;

  @ApiPropertyOptional({
    description: 'Filtrar por editorial',
    example: 'Editorial Sudamericana',
  })
  @IsOptional()
  @IsString()
  editorial?: string;

  @ApiPropertyOptional({
    description: 'Filtrar por autor',
    example: 'Gabriel García Márquez',
  })
  @IsOptional()
  @IsString()
  autor?: string;

  @ApiPropertyOptional({
    description: 'Filtrar por disponibilidad',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  disponibilidad?: boolean;

  @ApiPropertyOptional({
    description: 'Búsqueda en título, autor y editorial',
    example: 'garcía',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Campo por el cual ordenar',
    example: 'titulo',
    default: 'createdAt',
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({
    description: 'Orden de clasificación',
    enum: SortOrder,
    default: SortOrder.DESC,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder;

  @ApiPropertyOptional({
    description: 'Número de página',
    example: 1,
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number;

  @ApiPropertyOptional({
    description: 'Cantidad de elementos por página',
    example: 10,
    default: 10,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number;
}
