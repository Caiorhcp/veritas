import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import { SignInForm } from "@/features/auth/SignInForm";

test("shows validation errors and does not submit invalid input", async () => {
  const onSubmit = jest.fn();
  await render(<SignInForm onSubmit={onSubmit} />);

  await fireEvent.press(screen.getByRole("button", { name: "Sign in" }));

  expect(await screen.findByText("Enter a valid email")).toBeTruthy();
  expect(screen.getByText("At least 8 characters")).toBeTruthy();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("submits trimmed, lower-cased values", async () => {
  const onSubmit = jest.fn();
  await render(<SignInForm onSubmit={onSubmit} />);

  await fireEvent.changeText(screen.getByLabelText("Email"), "  Ana@Example.COM ");
  await fireEvent.changeText(screen.getByLabelText("Password"), "correct horse");
  await fireEvent.press(screen.getByRole("button", { name: "Sign in" }));

  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  expect(onSubmit.mock.calls[0][0]).toEqual({ email: "ana@example.com", password: "correct horse" });
});

test("announces a server error", async () => {
  await render(<SignInForm onSubmit={jest.fn()} error="Wrong email or password" />);
  expect(screen.getByRole("alert")).toHaveTextContent("Wrong email or password");
});
