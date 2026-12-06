interface StepperPropsVariantOverrides {}

export default function Stepper(props: { variant?: keyof StepperPropsVariantOverrides }) {
  const { variant } = props;
  return <div></div>;
}
