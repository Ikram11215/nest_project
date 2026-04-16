import { IsNumber, IsNotEmpty } from 'class-validator';

export class CreateInvestmentDto {
  @IsNumber()
  @IsNotEmpty()
  projectId: number;

  @IsNumber()
  @IsNotEmpty()
  amount: number;
}
