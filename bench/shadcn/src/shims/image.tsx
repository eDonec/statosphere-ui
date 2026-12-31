export default function Image({
  fill,
  ...props
}: React.ComponentProps<"img"> & { fill?: boolean }) {
  return <img data-fill={fill ? "" : undefined} {...props} />
}
