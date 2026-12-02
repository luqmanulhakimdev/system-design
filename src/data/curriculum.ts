import type { CourseModule, Lesson } from '../types/curriculum';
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
import {
  latencyThroughputLesson,
  statelessServicesLesson,
  transactionsIsolationLesson,
} from './lessons/foundationsExtras';
import {
  pubsubEventsLesson,
  restRpcGraphqlLesson,
  sagasLesson,
  timeoutsRetriesLesson,
} from './lessons/commArchExtras';
import {
  authorizationLesson,
  encryptionSecretsLesson,
  testingLesson,
} from './lessons/securityShippingExtras';

function withOrder(moduleId: string, lessons: Lesson[]): Lesson[] {
  return lessons.map((l, idx) => ({
    ...l,
    moduleId,
    orderInModule: idx + 1,
  }));
}

export const COURSE_MODULES: CourseModule[] = [
  {
    id: 'foundations',
    number: '01',
    title: 'Foundations',
    folderColor: '#E8A838',
    lessons: withOrder('foundations', [
      latencyThroughputLesson,
      clientServerLesson,
      capTheoremLesson,
    ]),
  },
  {
    id: 'scaling',
    number: '02',
    title: 'Scaling & Caching',
    folderColor: '#4BA3E3',
    lessons: withOrder('scaling', [
      scalabilityLesson,
      statelessServicesLesson,
      loadBalancingLesson,
      cachingCdnLesson,
      cdnLesson,
    ]),
  },
  {
    id: 'data-storage',
    number: '03',
    title: 'Data & Storage',
    folderColor: '#67B868',
    lessons: withOrder('data-storage', [
      sqlVsNosqlLesson,
      readReplicasLesson,
      databaseIndexingLesson,
      dataPartitioningLesson,
      shardingLesson,
      transactionsIsolationLesson,
      eventualConsistencyLesson,
    ]),
  },
  {
    id: 'communication',
    number: '04',
    title: 'Communication',
    folderColor: '#E89149',
    lessons: withOrder('communication', [
      restRpcGraphqlLesson,
      messageQueuesLesson,
      pubsubEventsLesson,
      websocketLesson,
    ]),
  },
  {
    id: 'reliability',
    number: '05',
    title: 'Reliability',
    folderColor: '#D95D5D',
    lessons: withOrder('reliability', [
      { ...faultToleranceLesson, title: 'Redundancy & Failover' },
      timeoutsRetriesLesson,
      rateLimitingLesson,
      circuitBreakerLesson,
    ]),
  },
  {
    id: 'architecture',
    number: '06',
    title: 'Architecture',
    folderColor: '#8E6CE6',
    lessons: withOrder('architecture', [
      monolithVsMicroservicesLesson,
      { ...serviceDiscoveryLesson, title: 'Service Discovery & Gateways' },
      consistentHashingLesson,
      sagasLesson,
    ]),
  },
  {
    id: 'security',
    number: '07',
    title: 'Security',
    folderColor: '#E25E8D',
    lessons: withOrder('security', [
      { ...apiGatewayAuthLesson, title: 'Authentication (JWT & OAuth)' },
      authorizationLesson,
      encryptionSecretsLesson,
    ]),
  },
  {
    id: 'observability',
    number: '08',
    title: 'Observability',
    folderColor: '#3B9B96',
    lessons: withOrder('observability', [monitoringObservabilityLesson]),
  },
  {
    id: 'shipping',
    number: '09',
    title: 'Shipping',
    folderColor: '#74B84A',
    lessons: withOrder('shipping', [
      testingLesson,
      { ...blueGreenCanaryLesson, title: 'CI/CD & Deployments' },
    ]),
  },
  {
    id: 'whole-systems',
    number: '10',
    title: 'Whole Systems',
    folderColor: '#48A999',
    lessons: withOrder('whole-systems', [urlShortenerLesson]),
  },
];

export const ALL_LESSONS = COURSE_MODULES.flatMap((m) => m.lessons);
