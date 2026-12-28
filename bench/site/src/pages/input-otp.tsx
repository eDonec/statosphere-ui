import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@statosphere/ui/input-otp";

export default function Page() {
  return (
    <main>
      <InputOTP maxLength={4}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>
    </main>
  );
}
