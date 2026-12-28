import { Translation } from "../lib/language";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@statosphere/ui/input-otp";

const texts = {
  en: {
    verificationCode: "Verification code",
  },
  ar: {
    verificationCode: "رمز التحقق",
  },
  he: {
    verificationCode: "קוד אימות",
  },
};

export default function InputOTPRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  return (
    <Field class="mx-auto max-w-xs">
      <FieldLabel for={`input-otp-rtl-${language}`}>{t.verificationCode}</FieldLabel>
      <InputOTP maxLength={6} defaultValue="123456" dir={dir} id={`input-otp-rtl-${language}`}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
    </Field>
  );
}
