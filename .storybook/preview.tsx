import "./preview.css";

import type { Preview } from "@storybook/react-vite";
import { themes } from "storybook/theming";

const preview: Preview = {
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="max-w-72">
        <Story />
      </div>
    ),
  ],
  parameters: {
    options: { storySort: { order: ["Forms", "Layout"] } },
    docs: { theme: themes.dark },
    a11y: { test: "error" },
  },
};

export default preview;
