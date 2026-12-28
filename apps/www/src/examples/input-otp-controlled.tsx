import { InputOTP, InputOTPGroup, InputOTPSlot } from "@statosphere/ui/input-otp";

export default function InputOTPControlled() {
  let value = $state("");

  return (
    <div class="space-y-2">
      <InputOTP maxLength={6} value={value} onChange={(next) => (value = next)}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <div class="text-center text-sm">{value === "" ? "Enter your one-time password." : `You entered: ${value}`}</div>
    </div>
  );
}
