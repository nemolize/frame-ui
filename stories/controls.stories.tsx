import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Section, Segmented, Select, Slider, Toggle } from "../src";

const meta: Meta = { title: "Controls" };
export default meta;

const AA = [
  { value: "off", label: "Off" },
  { value: "fxaa", label: "FXAA" },
  { value: "smaa", label: "SMAA" },
] as const;
const SCENES = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
] as const;

const SliderDemo = ({ disabled = false }: { disabled?: boolean }) => {
  const [value, setValue] = useState(1);
  return (
    <Slider
      label="Exposure"
      value={value}
      min={0}
      max={4}
      step="any"
      format={(v) => v.toFixed(2)}
      disabled={disabled}
      onChange={setValue}
    />
  );
};

const ShownDemo = () => {
  const [value, setValue] = useState(2);
  return (
    <Slider
      label="Exposure (auto)"
      value={value}
      shown={value / 4}
      min={0}
      max={4}
      step={0.1}
      format={(v) => `${v.toFixed(2)} EV`}
      onChange={setValue}
    />
  );
};

const ToggleDemo = ({ disabled = false }: { disabled?: boolean }) => {
  const [on, setOn] = useState(true);
  return (
    <Toggle
      label="Joysticks"
      checked={on}
      disabled={disabled}
      onChange={setOn}
    />
  );
};

const SegmentedDemo = ({ disabled = false }: { disabled?: boolean }) => {
  const [mode, setMode] = useState<(typeof AA)[number]["value"]>("fxaa");
  return (
    <Segmented
      label="Anti-aliasing"
      value={mode}
      options={AA}
      disabled={disabled}
      onChange={setMode}
    />
  );
};

const SelectDemo = ({ disabled = false }: { disabled?: boolean }) => {
  const [scene, setScene] = useState<(typeof SCENES)[number]["value"]>("a");
  return (
    <Select
      label="Scene"
      value={scene}
      options={SCENES}
      disabled={disabled}
      onChange={setScene}
    />
  );
};

const SectionDemo = ({ startOpen }: { startOpen: boolean }) => {
  const [open, setOpen] = useState(startOpen);
  return (
    <Section
      title="Display"
      open={open}
      onToggle={() => {
        setOpen(!open);
      }}
      action={<span className="text-xs text-neutral-500">action</span>}
    >
      <SliderDemo />
      <ToggleDemo />
      <SegmentedDemo />
      <SelectDemo />
    </Section>
  );
};

export const SliderStory: StoryObj = {
  name: "Slider",
  render: () => <SliderDemo />,
};
export const SliderShownValue: StoryObj = {
  name: "Slider, shown value apart from the track",
  render: () => <ShownDemo />,
};
export const SliderDisabled: StoryObj = {
  name: "Slider, disabled",
  render: () => <SliderDemo disabled />,
};
export const ToggleStory: StoryObj = {
  name: "Toggle",
  render: () => <ToggleDemo />,
};
export const ToggleDisabled: StoryObj = {
  name: "Toggle, disabled",
  render: () => <ToggleDemo disabled />,
};
export const SegmentedStory: StoryObj = {
  name: "Segmented",
  render: () => <SegmentedDemo />,
};
export const SegmentedDisabled: StoryObj = {
  name: "Segmented, disabled",
  render: () => <SegmentedDemo disabled />,
};
export const SelectStory: StoryObj = {
  name: "Select",
  render: () => <SelectDemo />,
};
export const SelectDisabled: StoryObj = {
  name: "Select, disabled",
  render: () => <SelectDemo disabled />,
};
export const SectionOpen: StoryObj = {
  name: "Section, open",
  render: () => <SectionDemo startOpen />,
};
export const SectionClosed: StoryObj = {
  name: "Section, closed",
  render: () => <SectionDemo startOpen={false} />,
};
