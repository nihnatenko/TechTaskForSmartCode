export type MatchResult = {
    claim: string;
    booking: string;
    mismatch: string[]; // list of fields that did not match among optional criteria (time, test, insurance)
};
