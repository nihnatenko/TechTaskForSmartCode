import { MatchService } from './match.service';
import { MatchRequest } from './dto/match.request.dto';

describe('MatchService', () => {
    let service: MatchService;

    beforeEach(() => {
        service = new MatchService();
    });

    it('returns the correct match with mismatches', () => {
        const data: MatchRequest = {
            bookings: [
                {
                    id: 'booking_9',
                    patient: 'patient_8',
                    test: 'test_1',
                    insurance: 'FASCHIM',
                    reservationDate: '2025-05-15T10:30:00.000Z',
                },
            ],
            claims: [
                {
                    id: 'claim_10',
                    medicalServiceCode: 'medical_service_2',
                    bookingDate: '2025-05-15T00:00:00.000Z',
                    insurance: 'FASCHIM',
                    patient: 'patient_8',
                },
            ],
            testsMap: [
                { bookingTestId: 'test_1', claimTestId: 'medical_service_1' },
                { bookingTestId: 'test_2', claimTestId: 'medical_service_2' },
            ],
        };

        const result = service.matchAll(data);

        expect(result).toHaveLength(1);
        expect(result[0]).toEqual({
            claim: 'claim_10',
            booking: 'booking_9',
            mismatch: ['test', 'time'],
        });
    });

    it('dont return a match if patient are different', () => {
        const data: MatchRequest = {
            bookings: [
                {
                    id: 'b1',
                    patient: 'p1',
                    test: 'test_1',
                    insurance: 'AON',
                    reservationDate: '2025-05-15T10:30:00.000Z',
                },
            ],
            claims: [
                {
                    id: 'c1',
                    medicalServiceCode: 'medical_service_1',
                    bookingDate: '2025-05-15T10:30:00.000Z',
                    insurance: 'AON',
                    patient: 'p2',
                },
            ],
            testsMap: [
                { bookingTestId: 'test_1', claimTestId: 'medical_service_1' },
            ],
        };

        const result = service.matchAll(data);
        expect(result).toHaveLength(0);
    });

    it('returns the most accurate match, if several possible', () => {
        const data: MatchRequest = {
            bookings: [
                {
                    id: 'booking_1',
                    patient: 'patient_1',
                    test: 'test_1',
                    insurance: 'AON',
                    reservationDate: '2025-05-15T10:30:00.000Z',
                },
            ],
            claims: [
                {
                    id: 'claim_1',
                    medicalServiceCode: 'medical_service_1',
                    bookingDate: '2025-05-15T10:30:00.000Z',
                    insurance: 'AON',
                    patient: 'patient_1',
                },
                {
                    id: 'claim_2',
                    medicalServiceCode: 'medical_service_1',
                    bookingDate: '2025-05-15T00:00:00.000Z',
                    insurance: 'AON',
                    patient: 'patient_1',
                },
            ],
            testsMap: [
                { bookingTestId: 'test_1', claimTestId: 'medical_service_1' },
            ],
        };

        const result = service.matchAll(data);
        expect(result).toHaveLength(1);
        expect(result[0].claim).toBe('claim_1');
    });
});
