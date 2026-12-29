import { record } from "../record";

function Pressed({ name }: { name: string }) {
  return (
    <button type="button" onClick={() => record("press", name)}>
      {name}
    </button>
  );
}

export const Below = () => (
  <div>
    <Pressed name="First" />
    <Pressed name="Late" load="visible" />
    <div style="height:400vh" />
    <Pressed name="Below" load="visible" />
  </div>
);
