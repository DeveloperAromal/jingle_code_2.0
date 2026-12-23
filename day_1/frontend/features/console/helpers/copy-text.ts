export async function copyText(text: string) {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const parent = document.querySelector("dialog[open]") ?? document.body;
  const input = document.createElement("textarea");
  input.value = text;
  input.style.position = "fixed";
  input.style.opacity = "0";
  parent.append(input);
  input.select();
  const isCopied = document.execCommand("copy");
  input.remove();

  if (!isCopied) {
    throw new Error("Copying isn't available.");
  }
}
