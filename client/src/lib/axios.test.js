import { handleResponseError } from "./axios";

describe("expired session handling", () => {
  let listener;

  beforeEach(() => {
    localStorage.clear();
    listener = jest.fn();
    window.addEventListener("revquiz:session-expired", listener);
  });

  afterEach(() => {
    window.removeEventListener("revquiz:session-expired", listener);
  });

  it("clears a stale token and signals the app on a 401", async () => {
    localStorage.setItem("token", "stale");
    await expect(
      handleResponseError({ response: { status: 401 }, config: { url: "/questions" } })
    ).rejects.toBeTruthy();
    expect(localStorage.getItem("token")).toBeNull();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("keeps the token when the login attempt itself is refused", async () => {
    localStorage.setItem("token", "still-valid");
    await expect(
      handleResponseError({ response: { status: 401 }, config: { url: "/auth/login" } })
    ).rejects.toBeTruthy();
    expect(localStorage.getItem("token")).toBe("still-valid");
    expect(listener).not.toHaveBeenCalled();
  });

  it("does nothing on a 401 when no token was stored", async () => {
    await expect(
      handleResponseError({ response: { status: 401 }, config: { url: "/users/me" } })
    ).rejects.toBeTruthy();
    expect(listener).not.toHaveBeenCalled();
  });

  it("does nothing on a server error", async () => {
    localStorage.setItem("token", "valid");
    await expect(
      handleResponseError({ response: { status: 500 }, config: { url: "/questions" } })
    ).rejects.toBeTruthy();
    expect(localStorage.getItem("token")).toBe("valid");
    expect(listener).not.toHaveBeenCalled();
  });
});
