import type { CourseModule } from '../types/curriculum';
import {
  cachingCdnLesson,
  capTheoremLesson,
  clientServerLesson,
  loadBalancingLesson,
  shardingLesson,
} from './lessons/coreFoundations';
import {
  circuitBreakerLesson,
  messageQueuesLesson,
  rateLimitingLesson,
  readReplicasLesson,
  sqlVsNosqlLesson,
} from './lessons/foundationsAndScaling';
import {
  apiGatewayAuthLesson,
  blueGreenCanaryLesson,
  urlShortenerLesson,
} from './lessons/dataCommReliability';
import { monolithVsMicroservicesLesson } from './lessons/monolithVsMicroservices';
import {
  cdnLesson,
  faultToleranceLesson,
  scalabilityLesson,
} from './lessons/scalingAndReliabilityExtra';
import {
  databaseIndexingLesson,
  dataPartitioningLesson,
  eventualConsistencyLesson,
} from './lessons/storageExtra';
import {
  consistentHashingLesson,
  monitoringObservabilityLesson,
  serviceDiscoveryLesson,
  websocketLesson,
} from './lessons/architectureAndOpsExtra';

export const COURSE_MODULES: CourseModule[] = [
  {
    id: 'foundations',
    number: '01',
    title: 'Foundations',
    folderColor: '#E8A838',
    lessons: [clientServerLesson, capTheoremLesson],
  },
  {
    id: 'scaling',
    number: '02',
    title: 'Scaling & Caching',
    folderColor: '#4BA3E3',
    lessons: [
      scalabilityLesson,
      loadBalancingLesson,
      cachingCdnLesson,
      cdnLesson,
      shardingLesson,
    ],
  },
  {
    id: 'data-storage',
    number: '03',
    title: 'Data & Storage',
    folderColor: '#67B868',
    lessons: [
      sqlVsNosqlLesson,
      readReplicasLesson,
      databaseIndexingLesson,
      dataPartitioningLesson,
      eventualConsistencyLesson,
    ],
  },
  {
    id: 'communication',
    number: '04',
    title: 'Communication',
    folderColor: '#E89149',
    lessons: [messageQueuesLesson, websocketLesson],
  },
  {
    id: 'reliability',
    number: '05',
    title: 'Reliability',
    folderColor: '#D95D5D',
    lessons: [rateLimitingLesson, circuitBreakerLesson, faultToleranceLesson],
  },
  {
    id: 'architecture',
    number: '06',
    title: 'Architecture',
    folderColor: '#8E6CE6',
    lessons: [
      monolithVsMicroservicesLesson,
      consistentHashingLesson,
      serviceDiscoveryLesson,
    ],
  },
  {
    id: 'security',
    number: '07',
    title: 'Security & Auth',
    folderColor: '#E25E8D',
    lessons: [apiGatewayAuthLesson],
  },
  {
    id: 'observability',
    number: '08',
    title: 'Observability',
    folderColor: '#3B9B96',
    lessons: [monitoringObservabilityLesson],
  },
  {
    id: 'shipping',
    number: '09',
    title: 'Shipping',
    folderColor: '#74B84A',
    lessons: [blueGreenCanaryLesson],
  },
  {
    id: 'whole-systems',
    number: '10',
    title: 'Whole Systems',
    folderColor: '#48A999',
    lessons: [urlShortenerLesson],
  },
];

export const ALL_LESSONS = COURSE_MODULES.flatMap((m) => m.lessons);
