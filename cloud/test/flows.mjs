export const flows = [
  async (page, click, see) => {
    await click("Acknowledge");
    await see("Acknowledged");
    await click("Add sample");
    await click("Add sample");
    await see("Recovered");
    await click("Run scenario");
    await see("15 min to recovery");
  },
];
