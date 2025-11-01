import { Body, Controller, Post } from '@nestjs/common';
import { MatchService } from './match.service';
import { MatchRequest } from './dto/match.request.dto';
import { MatchResult } from './dto/match.response.dto';

@Controller()
export class MatchController {
    constructor(private readonly matchService: MatchService) {}

    @Post('match')
    match(@Body() body: MatchRequest): MatchResult[] {
        return this.matchService.matchAll(body);
    }
}
