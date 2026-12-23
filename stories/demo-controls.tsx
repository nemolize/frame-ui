import { useState } from "react";

import { Segmented, Select, Slider, Toggle } from "../src";

export const DemoToggle = () => {
  const [on, setOn] = useState(true);
  return <Toggle label="Joysticks" checked={on} onChange={setOn} />;
};

const DemoSlider = () => {
  const [value, setValue] = useState(1);
  return (
    <Slider
      label="Exposure"
      value={value}
      min={0}
      max={4}
      step="any"
      format={(v) => v.toFixed(2)}
      onChange={setValue}
    />
  );
};

const DemoSegmented = () => {
  const [mode, setMode] = useState("fxaa");
  return (
    <Segmented
      label="Anti-aliasing"
      value={mode}
      options={[
        { value: "off", label: "Off" },
        { value: "fxaa", label: "FXAA" },
      ]}
      onChange={setMode}
    />
  );
};

const DemoSelect = () => {
  const [scene, setScene] = useState("a");
  return (
    <Select
      label="Scene"
      value={scene}
      options={[
        { value: "a", label: "Alpha" },
        { value: "b", label: "Beta" },
      ]}
      onChange={setScene}
    />
  );
};

export const DemoControls = () => (
  <>
    <DemoSlider />
    <DemoToggle />
    <DemoSegmented />
    <DemoSelect />
  </>
);

// The production build minifies function names, which "Show code" prints.
DemoToggle.displayName = "DemoToggle";
DemoControls.displayName = "DemoControls";
