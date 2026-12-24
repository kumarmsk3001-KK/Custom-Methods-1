/** @walnut_method
 * name: Generate Random String
 * description: Generates a random alphanumeric string of a requested length and stores it in a runtime variable
 * actionType: custom_generate_random_string
 * context: shared
 * needsLocator: false
 * category: Utility
 */
export async function generateRandomString(ctx) {
  const rawLength = String(ctx.args[0] ?? '').trim();
  const length = Number(rawLength);
  const variableName = String(ctx.args[1] ?? '').trim();

  if (rawLength === '' || !Number.isSafeInteger(length) || length < 0 || length > 10000) {
    throw new Error('Length must be a whole number from 0 to 10000.');
  }
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(variableName)) {
    throw new Error('Runtime variable name must start with a letter and contain only letters, numbers, or underscores.');
  }

  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += characters[Math.floor(Math.random() * characters.length)];
  }

  ctx.setVariable(variableName, result);
  ctx.log(`Generated a ${length}-character alphanumeric string and stored it in $[${variableName}].`);
}
