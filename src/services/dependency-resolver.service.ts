import { Injectable } from '@nestjs/common';
import { FeatureId, getFeatureDependencies } from '../config/features.config';

@Injectable()
export class DependencyResolverService {
  resolveFeatures(selectedFeatures: FeatureId[]): FeatureId[] {
    const resolved = new Set<FeatureId>();
    const resolving = new Set<FeatureId>();

    const resolve = (featureId: FeatureId): void => {
      if (resolved.has(featureId)) return;
      if (resolving.has(featureId)) {
        throw new Error(`Circular dependency detected for feature: ${featureId}`);
      }

      resolving.add(featureId);

      const dependencies = getFeatureDependencies(featureId);
      for (const dep of dependencies) {
        resolve(dep);
      }

      resolving.delete(featureId);
      resolved.add(featureId);
    };

    for (const feature of selectedFeatures) {
      resolve(feature);
    }

    return this.topologicalSort(Array.from(resolved));
  }

  private topologicalSort(features: FeatureId[]): FeatureId[] {
    const visited = new Set<FeatureId>();
    const result: FeatureId[] = [];

    const visit = (featureId: FeatureId): void => {
      if (visited.has(featureId)) return;
      visited.add(featureId);

      const dependencies = getFeatureDependencies(featureId);
      for (const dep of dependencies) {
        if (features.includes(dep)) {
          visit(dep);
        }
      }

      result.push(featureId);
    };

    for (const feature of features) {
      visit(feature);
    }

    return result;
  }

  getMissingDependencies(selectedFeatures: FeatureId[]): Map<FeatureId, FeatureId[]> {
    const missing = new Map<FeatureId, FeatureId[]>();

    for (const feature of selectedFeatures) {
      const deps = getFeatureDependencies(feature);
      const missingDeps = deps.filter((d) => !selectedFeatures.includes(d));

      if (missingDeps.length > 0) {
        missing.set(feature, missingDeps);
      }
    }

    return missing;
  }

  getGenerationOrder(features: FeatureId[]): FeatureId[] {
    const order: FeatureId[] = [];
    const priorityOrder: FeatureId[] = [
      FeatureId.REDIS,
      FeatureId.AUTH,
      FeatureId.USER,
      FeatureId.RBAC,
      FeatureId.MFA,
      FeatureId.EMAIL,
      FeatureId.QUEUE,
      FeatureId.SCALAR,
      FeatureId.AUDIT,
      FeatureId.HEALTH,
    ];

    for (const feature of priorityOrder) {
      if (features.includes(feature)) {
        order.push(feature);
      }
    }

    return order;
  }
}
