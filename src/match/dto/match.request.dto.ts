import {
    IsString,
    IsOptional,
    IsArray,
    IsISO8601,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class Booking {
    @IsString()
    id!: string;

    @IsString()
    patient!: string;

    @IsOptional()
    @IsString()
    test?: string;

    @IsOptional()
    @IsString()
    insurance?: string;

    @IsISO8601()
    reservationDate!: string;
}

export class Claim {
    @IsString()
    id!: string;

    @IsOptional()
    @IsString()
    medicalServiceCode?: string;

    @IsISO8601()
    bookingDate!: string;

    @IsOptional()
    @IsString()
    insurance?: string;

    @IsString()
    patient!: string;
}

export class TestMapItem {
    @IsString()
    bookingTestId!: string;

    @IsString()
    claimTestId!: string;
}

export class MatchRequest {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => Booking  as any)
    bookings!: Booking[];

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => Claim  as any)
    claims!: Claim[];

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => TestMapItem  as any)
    testsMap?: TestMapItem[];
}

