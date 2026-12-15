# Как помочь проекту

> by lozanovvv_

## Законы сервера

Формат пакета описан в `src/data/types.ts` (`LawPack`). Минимальный пример:

```ts
const pack: LawPack = {
  id: 'my-server',          // латиница, уникально
  name: 'Мой сервер',
  project: 'GTA 5 RP',
  codes: [
    {
      id: 'uk', title: 'Уголовный кодекс', short: 'УК', kind: 'criminal',
      articles: [
        { num: '12', title: 'Угроза убийством', text: '…', punishment: 'Лишение свободы на 3 года' },
        { num: '13', title: 'Кража', parts: [{ num: '1', text: '…', punishment: '…' }] },
      ],
    },
  ],
  memo: [{ id: 'arrest-order', title: 'Порядок задержания', items: ['…'] }],
}
```

`kind` определяет, в какой столбец памятки попадёт кодекс: `criminal`, `admin`, `procedural`,
`constitution`, `traffic`, `other`.

Пожалуйста, добавляйте только тексты, которые опубликованы сервером открыто, и указывайте дату в `updated`.

## Код

- `npm run dev` — разработка, `npm run build` — проверка типов и сборка, `npm run lint` — линтер.
- Стили — один файл `src/styles.css` с CSS-переменными для тёмной и светлой темы.
- Новые данные пользователя храните через `useStored` из `src/lib/storage.ts`.
