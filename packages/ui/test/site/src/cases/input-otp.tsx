import { InputOTP, InputOTPGroup, InputOTPSlot, type InputOTPProps } from "@statosphere/ui/input-otp";

const Slots = ({ count = 6 }: { count?: number }) => (
  <InputOTPGroup>
    {Array.from({ length: count }, (_, index) => (
      <InputOTPSlot index={index} data-testid={`slot-${index}`} />
    ))}
  </InputOTPGroup>
);

const Code = (props: Partial<InputOTPProps>) => (
  <InputOTP maxLength={6} {...props}>
    <Slots count={props.maxLength} />
  </InputOTP>
);

export const Base = () => <Code />;
export const Props = () => (
  <div>
    <Code data-testid="input-otp-1" disabled />
    <Code data-testid="input-otp-2" inputmode="numeric" />
    <Code data-testid="input-otp-3" inputmode="text" />
    <Code data-testid="input-otp-4" containerClassName="testclassname" />
    <Code data-testid="input-otp-5" maxLength={3} />
    <Code data-testid="input-otp-6" id="testid" name="testname" />
    <Code data-testid="input-otp-7" pattern=" " />
  </div>
);
export const Room = () => (
  <div class="flex flex-col items-center gap-10">
    <div data-testid="roomy">
      <Code />
    </div>
    <div data-testid="tight" class="w-fit overflow-x-auto p-2">
      <Code />
    </div>
  </div>
);
export const Autofocus = () => <Code autofocus />;
export function Complete() {
  let done = $state(false);
  return (
    <InputOTP maxLength={6} disabled={done} onComplete={() => (done = true)}>
      <Slots />
    </InputOTP>
  );
}
export function Controlled() {
  let value = $state("");
  return (
    <div>
      <InputOTP maxLength={6} value={value} onChange={(next) => (value = next)}>
        <Slots />
      </InputOTP>
      <output>{value}</output>
      <button type="button" onClick={() => (value = "")}>
        Clear
      </button>
    </div>
  );
}
export const Digits = () => <Code pattern="^\d+$" placeholder="000000" />;
