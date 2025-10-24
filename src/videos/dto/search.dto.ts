import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";
import { Transform } from "class-transformer";

export class SearchVideosDto {
  @IsArray()
  @IsString({ each: true })
  topics: string[] = [];

  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  @Max(600)
  minutes!: number;

  @IsOptional()
  @IsIn(["tr", "en"])
  lang?: "tr" | "en" = "tr";

  @IsOptional()
  @IsString()
  region?: string = "TR";
}
