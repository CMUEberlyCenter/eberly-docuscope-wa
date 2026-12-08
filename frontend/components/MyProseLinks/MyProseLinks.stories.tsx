import type { Meta, StoryObj } from "@storybook/react-vite";
import CoverLetter from "../../test/CoverLetter.json";
import { MyProseLinks } from "./MyProseLinks";
const meta = {
  component: MyProseLinks,
  title: "component/MyProseLinks",
  tags: ["autodocs"],
  args: { hostname: new URL("https://myprose.example.org"), selected: null },
  argTypes: { hostname: { control: false } },
} satisfies Meta<typeof MyProseLinks>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const PublicTask: Story = {
  args: {
    selected: {
      ...CoverLetter,
      public: true,
      _id: "task-123",
      info: { ...CoverLetter.info, id: "cover-letter" },
    },
  },
};
export const PrivateTask: Story = {
  args: { selected: { ...CoverLetter, public: false, _id: "task-123" } },
};
export const PublicTaskWithoutId: Story = {
  args: {
    selected: {
      ...CoverLetter,
      public: true,
      _id: "task-123",
      info: { ...CoverLetter.info, id: "" },
    },
  },
};
