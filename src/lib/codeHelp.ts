// Friendly explanations of mistakes in robot and workbench programs, shown right under the error, and a way to hand
// the program over to the AI mentor with one tap.

type Lang = 'ru' | 'en';

const RULES: [RegExp, string, string][] = [
  [/Переменная «(.+)» ещё не задана|The variable “(.+)” is not defined yet/, 'Python не знает имени «$1». Проверь, нет ли опечатки, и задай значение до использования: например, $1 = 0 выше в программе. Большие и маленькие буквы различаются: Led и LED — разные имена.', 'Python does not know the name “$1”. Check for a typo and give it a value before it is used, for example $1 = 0 higher up. Case matters: Led and LED are different names.'],
  [/Здесь нужно «:»|Expected “:” here/, 'После if, elif, else, while, for и def в конце строки ставится двоеточие «:», а следующие строки сдвигаются на 4 пробела.', 'After if, elif, else, while, for and def the line ends with a colon “:”, and the next lines are indented by 4 spaces.'],
  [/После двоеточия нужен блок|An indented block must follow/, 'Строки, которые выполняются внутри if, while или for, должны быть сдвинуты вправо на 4 пробела (клавиша Tab).', 'The lines that run inside if, while or for must be indented by 4 spaces (the Tab key).'],
  [/Лишний отступ|Unexpected indent/, 'Эта строка сдвинута, хотя она не внутри if, while или for. Убери лишние пробелы в начале.', 'This line is indented although it is not inside if, while or for. Remove the extra spaces at the start.'],
  [/Отступ не совпадает|does not match any outer level/, 'Отступы в одном блоке должны быть одинаковыми — по 4 пробела на уровень. Выровняй строку с соседними.', 'Indents in one block must match: 4 spaces per level. Line this one up with its neighbours.'],
  [/команда, ей нужны скобки|needs brackets/, 'Команду вызывают со скобками, даже пустыми: stop(), а не stop. В скобках — то, что ей нужно: forward(30).', 'A command is called with brackets, even empty ones: stop(), not stop. What it needs goes inside: forward(30).'],
  [/Нет такой команды|There is no command/, 'Такой команды нет. Сверь написание со списком команд под редактором — там все, что понимает робот или плата.', 'There is no such command. Compare the spelling with the list under the editor: it has everything the robot or board understands.'],
  [/Строку можно сложить только со строкой|adds only to a string/, 'Текст и число нельзя сложить напрямую. Преврати число в текст: "Расстояние " + str(cm).', 'Text and a number cannot be added directly. Turn the number into text: "Distance " + str(cm).'],
  [/Деление на ноль|Division by zero/, 'На ноль делить нельзя. Проверь, не может ли делитель стать нулём, — например, если датчик вернул 0.', 'You cannot divide by zero. Check whether the divisor can become 0, say if a sensor returned 0.'],
  [/Нет такого вывода|No such pin/, 'У Uno цифровые выводы 0–13 и аналоговые A0–A5. Пиши номер вывода или A0…A5 без кавычек.', 'The Uno has digital pins 0–13 and analog A0–A5. Write the pin number or A0…A5 without quotes.'],
  [/analog_read работает только|analog_read only works/, 'analog_read читает только аналоговые входы A0–A5. Для кнопок и цифровых датчиков — digital_read.', 'analog_read only reads the analog inputs A0–A5. Buttons and digital sensors use digital_read.'],
  [/Строка не закрыта|no closing quote/, 'Текст в кавычках должен закрываться той же кавычкой: "Привет" или \'Привет\'.', 'Quoted text must end with the same quote: "Hello" or \'Hello\'.'],
  [/Строка оборвалась|ends too early/, 'Выражение не закончено: не хватает числа, переменной или закрывающей скобки.', 'The expression is unfinished: a number, a variable or a closing bracket is missing.'],
  [/break\/continue вне цикла|outside a loop/, 'break и continue работают только внутри while или for.', 'break and continue only work inside while or for.'],
  [/return можно писать только|return only works/, 'return возвращает значение из своей функции (def). Вне функции он не нужен.', 'return gives a value back from your own function (def). Outside a function it is not needed.'],
  [/Слишком глубокая рекурсия|Recursion is too deep/, 'Функция вызывает сама себя без конца. Добавь условие, при котором она остановится.', 'The function calls itself endlessly. Add a condition that stops it.'],
];

/** a plain-words hint for an error message, or null */
export function explainError(msg: string, lang: Lang): string | null {
  for (const [re, ru, en] of RULES) {
    const m = msg.match(re);
    if (m) {
      const name = m[1] ?? m[2] ?? '';
      return (lang === 'ru' ? ru : en).replace(/\$1/g, name);
    }
  }
  return null;
}

/** opens the AI mentor with the program and the error attached */
export function askMentor(opts: { lang: Lang; where: string; code: string; error?: string | null; extra?: string }) {
  const L = (ru: string, en: string) => (opts.lang === 'ru' ? ru : en);
  const question = opts.error ? L(`Почему в моей программе ошибка «${opts.error}»? Объясни просто и подскажи, как исправить, но не пиши всю программу за меня.`, `Why does my program give the error “${opts.error}”? Explain simply and hint how to fix it, without writing the whole program for me.`) : L('Посмотри мою программу: всё ли в ней правильно и что можно улучшить? Подсказывай, но не переписывай целиком.', 'Look at my program: is it right, and what could be better? Give hints rather than rewriting it.');
  const details = `${opts.where}\n${L('Программа ученика', 'The student’s program')}:\n${opts.code.slice(0, 1400)}${opts.extra ? `\n${opts.extra}` : ''}`;
  window.dispatchEvent(new CustomEvent('ask-mentor', { detail: { question, details } }));
}
