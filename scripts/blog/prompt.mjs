import { createInterface } from 'node:readline';

export function createPromptSession() {
  const readline = createInterface({ input: process.stdin, output: process.stdout });

  const lines = readline[Symbol.asyncIterator]();

  let cancelled = false;

  readline.on('SIGINT', () => {
    cancelled = true;
    readline.close();
  });

  async function ask(prompt) {
    process.stdout.write(prompt);

    const answer = await lines.next();

    if (cancelled || answer.done) {
      throw new Error('CANCELLED');
    }

    return answer.value.trim();
  }

  async function required(prompt) {
    while (true) {
      const value = await ask(prompt);

      if (value) {
        return value;
      }

      console.log('此项不能为空，请重新填写。');
    }
  }

  return {
    ask,
    required,
    isCancelled: () => cancelled,
    close: () => readline.close(),
  };
}
