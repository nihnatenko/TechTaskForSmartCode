import { Injectable } from '@nestjs/common';
import {
    Booking,
    Claim,
    MatchRequest,
    TestMapItem,
} from './dto/match.request.dto';
import { MatchResult } from './dto/match.response.dto';

type Candidate = {
    booking: Booking;
    claim: Claim;
    score: number;
    mismatches: string[];
};

@Injectable()
export class MatchService {
    matchAll(req: MatchRequest): MatchResult[] {
        const bookings = req.bookings || [];
        const claims = req.claims || [];
        const testsMap = this.buildTestsMap(req.testsMap || []);

        const candidates: Candidate[] = [];

        for (const book of bookings) {
            for (const claim of claims) {
                if (!this.requiredMatch(book, claim)) continue;

                const { score, mismatches } = this.evaluateOptional(book, claim, testsMap);
                candidates.push({ booking: book, claim: claim, score, mismatches });
            }
        }

        candidates.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            if (a.mismatches.length !== b.mismatches.length)
                return a.mismatches.length - b.mismatches.length;
            return a.booking.id.localeCompare(b.booking.id) || a.claim.id.localeCompare(b.claim.id);
        });

        const usedBookings = new Set<string>();
        const usedClaims = new Set<string>();
        const results: MatchResult[] = [];

        for (const cand of candidates) {
            if (usedBookings.has(cand.booking.id)) continue;
            if (usedClaims.has(cand.claim.id)) continue;

            usedBookings.add(cand.booking.id);
            usedClaims.add(cand.claim.id);

            results.push({
                claim: cand.claim.id,
                booking: cand.booking.id,
                mismatch: cand.mismatches,
            });
        }

        return results;
    }

    private buildTestsMap(map: TestMapItem[]): Map<string, string> {
        const m = new Map<string, string>();
        for (const test of map) {
            if (test.bookingTestId && test.claimTestId) {
                m.set(test.bookingTestId, test.claimTestId);
            }
        }
        return m;
    }

    private requiredMatch(b: Booking, c: Claim): boolean {
        if (!b.patient || !c.patient) return false;
        if (b.patient !== c.patient) return false;

        const bookingDate = this.toUTCDateOnly(b.reservationDate);
        const claimDate = this.toUTCDateOnly(c.bookingDate);
        return bookingDate === claimDate;
    }

    private evaluateOptional(
        book: Booking,
        claim: Claim,
        testsMap: Map<string, string>,
    ): { score: number; mismatches: string[] } {
        let score = 0;
        const mismatches: string[] = [];

        const expectedClaimTest = book.test ? testsMap.get(book.test) : undefined;
        const testMatches = !!(expectedClaimTest && claim.medicalServiceCode === expectedClaimTest);
        if (testMatches) score += 1;
        else mismatches.push('test');

        const timeMatches = this.timeMatches(book.reservationDate, claim.bookingDate);
        if (timeMatches) score += 1;
        else mismatches.push('time');

        const insuranceMatches = (book.insurance || '') === (claim.insurance || '');
        if (insuranceMatches) score += 1;
        else mismatches.push('insurance');

        const filtered = mismatches.filter((field) => {
            if (field === 'test') {
                if (!book.test && !claim.medicalServiceCode) return false;
                return true;
            }
            if (field === 'time') {
                if (!book.reservationDate || !claim.bookingDate) return false;
                return true;
            }
            if (field === 'insurance') {
                if (!book.insurance && !claim.insurance) return false;
                return true;
            }
            return true;
        });

        return { score, mismatches: filtered };
    }

    private toUTCDateOnly(dateAndTime?: string): string | null {
        if (!dateAndTime) return null;
        const date = new Date(dateAndTime);
        if (Number.isNaN(date.getTime())) return null;
        const year = date.getUTCFullYear();
        const month = date.getUTCMonth() + 1;
        const day = date.getUTCDate();
        return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    }

    private timeMatches(bookDate?: string, claimDate?: string): boolean {
        if (!bookDate || !claimDate) return false;
        const book = new Date(bookDate);
        const claim = new Date(claimDate);
        if (Number.isNaN(book.getTime()) || Number.isNaN(claim.getTime())) return false;
        return book.getUTCHours() === claim.getUTCHours() && book.getUTCMinutes() === claim.getUTCMinutes();
    }
}
