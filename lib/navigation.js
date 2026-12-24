export const navigation = [
  ['/explore/', 'Исследовать'], ['/map/', 'Карта'], ['/routes/', 'Маршруты'],
  ['/activities/', 'Чем заняться'], ['/stay/', 'Где остановиться'], ['/journal/', 'Журнал'],
]

export const attractionCategories = {
  mountain: ['mountains', 'Горы'], river: ['rivers', 'Реки'],
  waterfall: ['waterfalls', 'Водопады'], cave: ['caves', 'Пещеры'],
  viewpoint: ['viewpoints', 'Смотровые площадки'], museum: ['museums', 'Музеи'],
  monument: ['historical', 'История и памятники'], lake: ['lakes', 'Озёра'],
  rock: ['rocks', 'Скалы'],
}

export const scenarioLinks = [
  ['weekend', 'На выходные', 'time'], ['family', 'С детьми', 'party'],
  ['car', 'На машине', 'transport'], ['mountains', 'В горы', 'interest'],
  ['water', 'К реке', 'interest'], ['camping', 'С палаткой', 'interest'],
]

export const tripFields = {
  time: ['Сколько времени', { hours: 'Несколько часов', day: 'Один день', weekend: 'Выходные', '3-5': '3–5 дней', week: 'Неделя' }],
  party: ['С кем', { solo: 'Один', couple: 'Вдвоём', family: 'С детьми', group: 'Компанией' }],
  interest: ['Что интересно', { nature: 'Природа', mountains: 'Горы', fishing: 'Рыбалка', water: 'К реке', adventure: 'Приключения', history: 'История', quiet: 'Уединение', active: 'Активный отдых', camping: 'С палаткой' }],
  origin: ['Откуда', { novokuznetsk: 'Новокузнецк', kemerovo: 'Кемерово', novosibirsk: 'Новосибирск', sheregesh: 'Шерегеш', other: 'Другая точка' }],
  transport: ['Транспорт', { car: 'Автомобиль', public: 'Общественный транспорт', walking: 'Пешком' }],
}

export const stayFilters = {
  river: 'У реки', mountains: 'В горах', panoramic: 'Панорамные окна', couple: 'Для двоих',
  family: 'Для семьи', sauna: 'С баней', forest: 'В лесу', fishing: 'Рыбалка', private: 'Отдельная территория',
}
