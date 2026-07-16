export function obtenerCamposTocados<T extends Record<string, any>>(
    formSignal: any,
    fieldNames: readonly string[]
  ): Partial<T> {
    const touched: Record<string, any> = {};

    for (const fieldName of fieldNames) {
      try {
        const fieldSignal = formSignal[fieldName];

        if (fieldSignal && typeof fieldSignal === 'function') {
          const fieldState = fieldSignal();

          if (fieldState.touched && fieldState.touched()) {
            touched[fieldName] = fieldState.value();
          }
        }
      } catch (error) {
        console.warn(`Error accessing field ${fieldName}:`, error);
      }
    }

    return touched as Partial<T>;
  }