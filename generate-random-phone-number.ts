/** @walnut_method
 * name: Generate Random Phone Number
 * description: Generates a 10-digit local test phone number and stores it in a runtime variable
 * actionType: custom_generate_random_phone_number
 * context: shared
 * needsLocator: false
 * category: Utility
 */
export async function generateRandomPhoneNumber(ctx) {
  const variableName = String(ctx.args[0] ?? '').trim();

  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(variableName)) {
    throw new Error('Runtime variable name must start with a letter and contain only letters, numbers, or underscores.');
  }

  // Use a non-zero first digit so the result remains a 10-digit string.
  let phoneNumber = String(Math.floor(Math.random() * 8) + 2);
  for (let i = 1; i < 10; i += 1) {
    phoneNumber += String(Math.floor(Math.random() * 10));
  }

  ctx.setVariable(variableName, phoneNumber);
  ctx.log(`Generated a 10-digit phone number and stored it in $[${variableName}].`);
}