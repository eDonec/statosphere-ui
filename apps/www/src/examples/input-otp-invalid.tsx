import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@statosphere/ui/input-otp";

export default function InputOTPInvalid() {
  let value = $state("000000");

  return (
    <InputOTP maxLength={6} value={value} onChange={(next) => (value = next)}>
      <InputOTPGroup>
        <InputOTPSlot index={0} aria-invalid />
        <InputOTPSlot index={1} aria-invalid />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={2} aria-invalid />
        <InputOTPSlot index={3} aria-invalid />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={4} aria-invalid />
        <InputOTPSlot index={5} aria-invalid />
      </InputOTPGroup>
    </InputOTP>
  );
}
