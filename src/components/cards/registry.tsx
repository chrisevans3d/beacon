import { NightSkyCard } from './NightSkyCard';
import { WeatherHeaderCard } from './WeatherHeaderCard';
import { FiveDayCard } from './FiveDayCard';
import { TreasureQuestCard } from '../TreasureQuest';
import { GroundedCard } from './GroundedCard';
import { FamilyWeatherCard } from './FamilyWeatherCard';
import { CardDefinition } from '../../types/dashboard-cards';
import { ClockWeatherCard } from './ClockWeatherCard';
import { FamilyCalendarCard } from './FamilyCalendarCard';
import { AgendaTodayCard } from './AgendaTodayCard';
import { AgendaWeekCard } from './AgendaWeekCard';
import { MenuCard } from './MenuCard';
import { TasksCard } from './TasksCard';
import { ShoppingCard } from './ShoppingCard';
import { HaEntityCard } from './HaEntityCard';
import { HaEntitiesListCard } from './HaEntitiesListCard';
import { HaToggleCard } from './HaToggleCard';

const nightSkyDefaults = { entity_id: '', latitude: '', longitude: '', azimuth_start: '270', azimuth_end: '340', min_altitude: '25', max_altitude: '90' };
const nightSkyFields: CardDefinition['configFields'] = [
  { type: 'entity', key: 'entity_id', labelKey: 'cards.common.entityLabel' },
  { type: 'text', key: 'latitude', labelKey: 'cards.nightSky.latitude' },
  { type: 'text', key: 'longitude', labelKey: 'cards.nightSky.longitude' },
  { type: 'text', key: 'azimuth_start', labelKey: 'cards.nightSky.azimuthStart' },
  { type: 'text', key: 'azimuth_end', labelKey: 'cards.nightSky.azimuthEnd' },
  { type: 'text', key: 'min_altitude', labelKey: 'cards.nightSky.minAltitude' },
  { type: 'text', key: 'max_altitude', labelKey: 'cards.nightSky.maxAltitude' },
];

export const cardRegistry: Record<string, CardDefinition> = {
  'weather-night-header': {
    type: 'weather-night-header',
    displayNameKey: 'cards.weatherHeader.displayName',
    icon: '🌙',
    component: WeatherHeaderCard,
    defaultConfig: { ...nightSkyDefaults },
    defaultSize: 'sm',
    allowedRegions: ['topbar'],
    configFields: nightSkyFields,
  },
  'next-five-days': {
    type: 'next-five-days',
    displayNameKey: 'cards.nextFiveDays.displayName',
    icon: '🗓️',
    component: FiveDayCard,
    defaultConfig: {},
    defaultSize: 'lg',
    allowedRegions: ['main'],
  },
  'treasure-quest': {
    type: 'treasure-quest',
    displayNameKey: 'nav.treasureQuest',
    icon: '★',
    component: TreasureQuestCard,
    defaultConfig: {},
    defaultSize: 'md',
    allowedRegions: ['main', 'sidebar'],
  },
  grounded: {
    type: 'grounded',
    displayNameKey: 'nav.grounded',
    icon: '🚫',
    component: GroundedCard,
    defaultConfig: {},
    defaultSize: 'md',
    allowedRegions: ['main', 'sidebar'],
  },
  'family-weather-forecast': {
    type: 'family-weather-forecast',
    displayNameKey: 'cards.familyWeather.forecastName',
    icon: '🌤️',
    component: FamilyWeatherCard,
    defaultConfig: { entity_id: '' },
    defaultSize: 'lg',
    allowedRegions: ['main', 'sidebar'],
    configFields: [{ type: 'entity', key: 'entity_id', labelKey: 'cards.common.entityLabel' }],
  },
  'family-weather': {
    type: 'family-weather',
    displayNameKey: 'cards.familyWeather.displayName',
    icon: '🌙',
    component: NightSkyCard,
    defaultConfig: { ...nightSkyDefaults },
    defaultSize: 'lg',
    allowedRegions: ['main', 'sidebar'],
    configFields: nightSkyFields,
  },
  'clock-weather': {
    type: 'clock-weather',
    displayNameKey: 'cards.clockWeather.displayName',
    icon: '🕐',
    component: ClockWeatherCard,
    defaultConfig: {},
    defaultSize: 'lg',
    allowedRegions: ['topbar', 'main', 'sidebar'],
  },
  'family-calendar': {
    type: 'family-calendar',
    displayNameKey: 'cards.familyCalendar.displayName',
    icon: '📅',
    component: FamilyCalendarCard,
    defaultConfig: { show_other: true },
    defaultSize: 'lg',
    configFields: [
      {
        type: 'toggle',
        key: 'show_other',
        labelKey: 'cards.familyCalendar.showOtherLabel',
        descriptionKey: 'cards.familyCalendar.showOtherDescription',
      },
    ],
    allowedRegions: ['main'],
  },
  'agenda-today': {
    type: 'agenda-today',
    displayNameKey: 'cards.agendaToday.displayName',
    icon: '📋',
    component: AgendaTodayCard,
    defaultConfig: {},
    defaultSize: 'md',
    allowedRegions: ['main'],
  },
  'agenda-week': {
    type: 'agenda-week',
    displayNameKey: 'cards.agendaWeek.displayName',
    icon: '🗓️',
    component: AgendaWeekCard,
    defaultConfig: {},
    defaultSize: 'md',
    allowedRegions: ['main'],
  },
  menu: {
    type: 'menu',
    displayNameKey: 'cards.menu.displayName',
    icon: '🍽️',
    component: MenuCard,
    defaultConfig: {},
    defaultSize: 'sm',
    allowedRegions: ['sidebar'],
  },
  tasks: {
    type: 'tasks',
    displayNameKey: 'cards.tasks.displayName',
    icon: '✅',
    component: TasksCard,
    defaultConfig: {},
    defaultSize: 'sm',
    allowedRegions: ['sidebar'],
  },
  shopping: {
    type: 'shopping',
    displayNameKey: 'cards.shopping.displayName',
    icon: '🛒',
    component: ShoppingCard,
    defaultConfig: { shoppingEntity: '' },
    defaultSize: 'sm',
    configFields: [
      { type: 'entity', key: 'shoppingEntity', labelKey: 'cards.shopping.entityLabel' },
    ],
    allowedRegions: ['sidebar'],
  },
  'ha-entity': {
    type: 'ha-entity',
    displayNameKey: 'cards.haEntity.displayName',
    icon: '📟',
    component: HaEntityCard,
    defaultConfig: { entity_id: '', title: '', subtitle: '' },
    defaultSize: 'sm',
    configFields: [
      { type: 'entity', key: 'entity_id', labelKey: 'cards.common.entityLabel' },
      { type: 'text', key: 'title', labelKey: 'cards.common.titleLabel' },
      { type: 'text', key: 'subtitle', labelKey: 'cards.common.subtitleLabel' },
    ],
    allowedRegions: ['topbar', 'sidebar', 'main'],
  },
  'ha-entities-list': {
    type: 'ha-entities-list',
    displayNameKey: 'cards.haEntitiesList.displayName',
    icon: '📶',
    component: HaEntitiesListCard,
    defaultConfig: { title: '', subtitle: '', entity_ids: [] },
    defaultSize: 'sm',
    configFields: [
      { type: 'text', key: 'title', labelKey: 'cards.common.titleLabel' },
      { type: 'text', key: 'subtitle', labelKey: 'cards.common.subtitleLabel' },
      { type: 'entity-list', key: 'entity_ids', labelKey: 'cards.common.entitiesLabel' },
    ],
    allowedRegions: ['topbar', 'sidebar', 'main'],
  },
  'ha-toggle': {
    type: 'ha-toggle',
    displayNameKey: 'cards.haToggle.displayName',
    icon: '💡',
    component: HaToggleCard,
    defaultConfig: { entity_ids: [], title: '', subtitle: '' },
    defaultSize: 'sm',
    configFields: [
      { type: 'entity-list', key: 'entity_ids', labelKey: 'cards.common.entitiesLabel', legacyKey: 'entity_id' },
      { type: 'text', key: 'title', labelKey: 'cards.common.titleLabel' },
      { type: 'text', key: 'subtitle', labelKey: 'cards.common.subtitleLabel' },
    ],
    allowedRegions: ['topbar', 'sidebar', 'main'],
  },
};

export function getCardDefinition(type: string): CardDefinition | undefined {
  return cardRegistry[type];
}
