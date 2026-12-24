# Explore Shoria

Статический путеводитель по Горной Шории. Next.js собирает HTML из Markdown с YAML-метаданными. Карта работает через MapLibre GL JS и OpenStreetMap. GitHub Actions собирает индекс Pagefind и публикует каталог на GitHub Pages.

## Локальный запуск

```sh
npm ci
npm run dev
```

Откройте http://localhost:3000. Для проверки статического экспорта используйте `npm run build`, затем `npm run index` для Pagefind и `npm run preview` для просмотра на http://localhost:4173. Команда индексации скачивает закреплённую версию Pagefind при первом запуске. До индексации работает встроенный поиск по текстам.

## Публикация материала

Добавьте файл `.md` в один из разделов `content/`: `places`, `attractions`, `routes`, `activities`, `accommodation` или `articles`.

```markdown
---
title: Смотровая площадка над Мундыбашем
slug: mundybash-viewpoint
description: Пример описания прогулки.
type: viewpoint
location: mundybash
coordinates: { lat: 53.0, lng: 87.0 }
seasons: [summer, autumn]
difficulty: easy
duration: 40
distance: 2.5
tags: [горы, прогулки]
demo: true
---

## О месте

Здесь можно описать площадку и путь к ней.
```

- `slug` по умолчанию совпадает с именем файла. `location` ссылается на slug из `places`.
- `type` создаёт тематическую страницу достопримечательностей. Отображаемые названия задаются в `lib/catalog.js`.
- `seasons` принимает `spring`, `summer`, `autumn` и `winter`. Сложность задаётся как `easy`, `moderate` или `hard`. Время указывается в минутах, длина маршрута в километрах.
- `coordinates` добавляет точку на карту и в `places.geojson`. На карточках жилья и объектов выводятся ближайшие точки в радиусе 50 км с расстоянием по прямой.
- `cover` и `gallery` ссылаются на файлы из `public/images/`, например `/images/cover.webp`. Для фото в `gallery` также можно задать объекты с полями `src` и `alt`.
- `track` принимает путь вроде `/tracks/walk.gpx`. `booking` принимает адрес внешней страницы бронирования.
- Для условных данных используйте `demo: true`. Карточка получает пометку «Пример» и исключается из sitemap, полнотекстового поиска и рекомендаций на карточках реальных объектов.

## GitHub Pages

В репозитории выберите **Settings → Pages → Source → GitHub Actions**. Workflow из проекта `industrial-teploobmen` запускается при пуше в `main` или вручную. Он получает путь и домен из настройки Pages, генерирует экспорт в `out/`, создаёт поисковый индекс и публикует артефакт.

Для Яндекс Метрики задайте номер счётчика в переменной GitHub Actions `METRIKA_ID`. Для локальной проверки сборки под вложенным адресом задайте `BASE_PATH=/explore-shoria` и `SITE_ORIGIN=https://hastes.github.io` при вызове `npm run build`. При просмотре такой сборки сервируйте `out/` по тому же вложенному адресу.

## SEO

[Редакционный план](SEO.md) хранит приоритеты, кластеры и требования к карточкам. Для отдельного адреса путеводителя можно указать `permalink`, например `/sheregesh/summer/`. Такой материал остаётся в каталоге своего раздела и получает один адрес в sitemap и поиске.
