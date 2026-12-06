
export type InterestMethod = 'reducing' | 'flat';

export interface LoanCalculatorInput {
  vehiclePrice: number;
  downPayment: number;
  principal: number;
  interestRate: number;
  tenureMonths: number;
  additionalCharges: number;
  interestMethod: InterestMethod;
}

export interface SavedCalculation {
  id: string;
  date: string;
  input: LoanCalculatorInput;
  totalPayable: number;
  emi: number;
}
