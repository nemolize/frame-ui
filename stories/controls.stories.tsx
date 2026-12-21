import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Section, Segmented, Select, Slider, Toggle } from "../src";

const meta: Meta = { title: "Controls" };
export default meta;

const PanelDemo = () => {
  const [open, setOpen] = useState(true);
  const [exposure, setExposure] = useState(1);
  const [on, setOn] = useState(true);
  const [mode, setMode] = useState<"off" | "fxaa" | "smaa">("fxaa");
  const [scene, setScene] = useState("a");
  return (
    <Section
      title="Display"
      open={open}
      onToggle={() => {
        setOpen(!open);
      }}
    >
      <Slider
        label="Exposure"
        value={exposure}
        min={0}
        max={4}
        step="any"
        format={(v) => v.toFixed(2)}
        onChange={setExposure}
      />
      <Toggle label="Joysticks" checked={on} onChange={setOn} />
      <Segmented
        label="Anti-aliasing"
        value={mode}
        options={[
          { value: "off", label: "Off" },
          { value: "fxaa", label: "FXAA" },
          { value: "smaa", label: "SMAA" },
        ]}
        onChange={setMode}
      />
      <Select
        label="Scene"
        value={scene}
        options={[
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta" },
        ]}
        onChange={setScene}
      />
    </Section>
  );
};

export const Panel: StoryObj = { render: () => <PanelDemo /> };
