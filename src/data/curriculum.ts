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
import {
  alertingLesson,
  correlationIdLesson,
  distributedTracesLesson,
  loggingLesson,
  metricsLesson,
  monitoringLesson,
  observabilityLesson,
} from './lessons/observabilitySuite';
import {
  callbacksLesson,
  containersLesson,
  idempotencyKeyLesson,
  lockingLesson,
  ssoLesson,
  webhooksLesson,
} from './lessons/reliabilityAndCommsSuite';
import {
  cleanArchitectureLesson,
  dddLesson,
  dlqLesson,
  eventDrivenLesson,
  p2pLesson,
  sdkLesson,
  serverlessLesson,
} from './lessons/modernArchAndSdkSuite';
import {
  paymentPlatformLesson,
  retryMechanismLesson,
  secretManagementLesson,
} from './lessons/retrySecretsPaymentSuite';
import {
  kycLesson,
  mdrSettlementLesson,
  negativeConfirmationLesson,
  openCloseAmountLesson,
  paymentActorsLesson,
  refundChargebackLesson,
} from './lessons/paymentPlatformSuite';
import {
  formVerificationLesson,
  notificationSystemLesson,
  paginationLesson,
} from './lessons/webPatternsSuite';
import {
  cookiesLesson,
  localStorageLesson,
  sessionLesson,
} from './lessons/clientStateSuite';
import {
  concurrencyHazardsLesson,
  concurrencyVsParallelismLesson,
  singleApiLesson,
} from './lessons/concurrencyAndApiSuite';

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
    title: 'Core Foundations & Networking',
    folderColor: '#E8A838',
    lessons: withOrder('foundations', [
      latencyThroughputLesson,
      concurrencyVsParallelismLesson,
      concurrencyHazardsLesson,
      clientServerLesson,
      capTheoremLesson,
    ]),
  },
  {
    id: 'scaling',
    number: '02',
    title: 'Scalability & Edge Caching',
    folderColor: '#4BA3E3',
    lessons: withOrder('scaling', [
      scalabilityLesson,
      statelessServicesLesson,
      serverlessLesson,
      loadBalancingLesson,
      cachingCdnLesson,
      cdnLesson,
    ]),
  },
  {
    id: 'data-storage',
    number: '03',
    title: 'Storage & Data Engines',
    folderColor: '#67B868',
    lessons: withOrder('data-storage', [
      sqlVsNosqlLesson,
      databaseIndexingLesson,
      paginationLesson,
      readReplicasLesson,
      dataPartitioningLesson,
      shardingLesson,
      transactionsIsolationLesson,
      lockingLesson,
      eventualConsistencyLesson,
    ]),
  },
  {
    id: 'communication',
    number: '04',
    title: 'Protocols & Messaging',
    folderColor: '#E89149',
    lessons: withOrder('communication', [
      restRpcGraphqlLesson,
      singleApiLesson,
      messageQueuesLesson,
      pubsubEventsLesson,
      websocketLesson,
      callbacksLesson,
      webhooksLesson,
      sdkLesson,
      p2pLesson,
    ]),
  },
  {
    id: 'reliability',
    number: '05',
    title: 'Resilience & Fault Tolerance',
    folderColor: '#D95D5D',
    lessons: withOrder('reliability', [
      { ...faultToleranceLesson, title: 'Redundancy & Multi-AZ Failover' },
      timeoutsRetriesLesson,
      retryMechanismLesson,
      idempotencyKeyLesson,
      dlqLesson,
      rateLimitingLesson,
      circuitBreakerLesson,
    ]),
  },
  {
    id: 'architecture',
    number: '06',
    title: 'Distributed Architecture',
    folderColor: '#8E6CE6',
    lessons: withOrder('architecture', [
      monolithVsMicroservicesLesson,
      { ...serviceDiscoveryLesson, title: 'Service Discovery & API Gateways' },
      consistentHashingLesson,
      sagasLesson,
      eventDrivenLesson,
      dddLesson,
      cleanArchitectureLesson,
    ]),
  },
  {
    id: 'security',
    number: '07',
    title: 'Identity, State & Security',
    folderColor: '#E25E8D',
    lessons: withOrder('security', [
      cookiesLesson,
      localStorageLesson,
      sessionLesson,
      { ...apiGatewayAuthLesson, title: 'Authentication (JWT & OAuth2)' },
      authorizationLesson,
      ssoLesson,
      formVerificationLesson,
      encryptionSecretsLesson,
      secretManagementLesson,
    ]),
  },
  {
    id: 'observability',
    number: '08',
    title: 'Observability & SRE',
    folderColor: '#3B9B96',
    lessons: withOrder('observability', [
      monitoringLesson,
      observabilityLesson,
      loggingLesson,
      metricsLesson,
      distributedTracesLesson,
      correlationIdLesson,
      alertingLesson,
    ]),
  },
  {
    id: 'shipping',
    number: '09',
    title: 'Delivery & Infrastructure',
    folderColor: '#74B84A',
    lessons: withOrder('shipping', [
      containersLesson,
      testingLesson,
      { ...blueGreenCanaryLesson, title: 'CI/CD & Progressive Delivery' },
    ]),
  },
  {
    id: 'whole-systems',
    number: '10',
    title: 'End-to-End Case Studies',
    folderColor: '#48A999',
    lessons: withOrder('whole-systems', [
      urlShortenerLesson,
      notificationSystemLesson,
    ]),
    subGroups: [
      {
        id: 'payment-platform',
        title: 'Payment Platform',
        folderColor: '#E58E3C',
        lessons: withOrder('whole-systems', [
          { ...paymentPlatformLesson, title: 'Payment Architecture Overview' },
          paymentActorsLesson,
          openCloseAmountLesson,
          negativeConfirmationLesson,
          mdrSettlementLesson,
          refundChargebackLesson,
          kycLesson,
        ]).map((l, idx) => ({ ...l, orderInModule: idx + 3 })),
      },
    ],
  },
];

export const ALL_LESSONS = COURSE_MODULES.flatMap((m) => [
  ...m.lessons,
  ...(m.subGroups?.flatMap((sg) => sg.lessons) ?? []),
]);
