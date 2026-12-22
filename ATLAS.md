# GPT // EVOLUTION — атлас моделей

Актуальная версия открывается через [index.html](index.html). Страница, рисунок, локальный Manrope и данные работают без подключения к сети. Интернет нужен для перехода к первоисточникам. Прежние документы, снимки и прототипы сохранены отдельно. Описание демонстрационных значений в исходном README относится к первой версии.

## Навигация

- Цветные линии соединяют пять поколений. Подписанная ветвь открывает конкретную модель. В поколении доступны те же ветви и список с датами API.
- Индекс ищет по названию, поколению, ID и конфигурации. Например, `Terra`, `6.2`, `gpt-6.3-astra-healthcare` или `архив`. Enter открывает первое совпадение. Esc в поле сначала очищает поиск.
- Ссылки в конце досье ведут к другим моделям поколения и версиям того же семейства. «Вся карта» и Esc возвращают к обзору. Кнопки браузера восстанавливают выбранную модель. Прежний адрес `#astra` ведёт к GPT-6.3 Astra.
- Для перемещения по увеличенной карте подходят мышь, касание и стрелки. Клавиши Tab и Enter позволяют выбрать узел без перетаскивания. При включённом системном ограничении движения камера и досье переключаются сразу.
- Плетение линий, цвет, названия разделов и размер световых фигур — авторская интерпретация. Они не измеряют быстродействие или интеллект. «Ленивость» у GPT-6.2 отражает мнение автора.

## Состав и источники

Сверка 22.12.2026. Перечень ограничен четырьмя семействами из [каталога OpenAI](https://developers.openai.com/api/docs/models/all). Для каждой выпущенной модели досье содержит ссылку на её технические параметры. Даты в таблице относятся к записям [журнала API](https://developers.openai.com/api/docs/changelog).

| Поколение | Модели и ссылки на спецификации | Релиз API в 2026 году |
| --- | --- | --- |
| GPT-5.6 | [Luna](https://developers.openai.com/api/docs/models/gpt-5.6-luna), [Terra](https://developers.openai.com/api/docs/models/gpt-5.6-terra), [Sol](https://developers.openai.com/api/docs/models/gpt-5.6-sol) | 9 июля, после [предпросмотра 26 июня](https://openai.com/index/previewing-gpt-5-6-sol/) |
| GPT-6 | [Astra](https://developers.openai.com/api/docs/models/gpt-6-astra) | 3 сентября, поэтапно |
| GPT-6 | [Luna](https://developers.openai.com/api/docs/models/gpt-6-luna), [Sol](https://developers.openai.com/api/docs/models/gpt-6-sol) | 22 сентября |
| GPT-6.1 | [Sol](https://developers.openai.com/api/docs/models/gpt-6.1-sol) | 29 сентября |
| GPT-6.1 | [Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) | 26 октября |
| GPT-6.2 | [Astra](https://developers.openai.com/api/docs/models/gpt-6.2-astra), [Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol) | 17 ноября |
| GPT-6.3 | [Astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra) | 11 декабря |

Для [GPT-6.1 Astra](https://openai.com/index/managing-frontier-ai-risk/) есть отдельная архивная запись. OpenAI сообщила, что отложила выпуск. У записи нет ID модели в API или перенесённых параметров других Astra.

Глобальное развёртывание в отдельных продуктах описано по [записям ChatGPT](https://help.openai.com/en/articles/6825453-chatgpt-release-notes). Даты полного охвата неизвестны. Режимы рассуждения относятся к [Responses API](https://developers.openai.com/api/docs/guides/deployment-checklist). Лимиты и [цены](https://developers.openai.com/api/docs/pricing) базовых моделей нельзя автоматически применять к продуктовым тарифам, Healthcare или Law. Время первого доступа в API для Law не подтверждено.

## Статическая версия

Для размещения в подкаталоге достаточно распаковать `GPT-EVOLUTION-ATLAS.zip`. В корне должны лежать `index.html`, `mark.svg`, `atlas.css`, `field.js`, `catalog.js`, `branches.js`, `records.js`, `atlas.js` и каталог `fonts` с лицензией. Сборка и серверное перенаправление не требуются.

При обновлении сверяйте каждую запись в `catalog.js` с её собственным источником. Геометрия ответвлений находится в `branches.js`, основное плетение и жёлтая апертура — в `field.js`. Проверка через `node qa/check.cjs` использует Playwright, локальный браузер и временный путь `/gpt-evolution/`. Эти средства не входят в статический сайт.
