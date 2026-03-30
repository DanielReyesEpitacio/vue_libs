export const Validator = {
  /**
   * Componer un conjunto de validadores y devolver una nueva función
   * que al ser llamada con un string, recorra los validadores.
   *
   * @param validators Un arreglo de funciones validadoras.
   * @returns Una función que recibe un string y valida el valor con todos los validadores.
   */
  compose(validators: ((value: string) => string | null)[]): (value: string) => string | null {
    return (value: string): string | null => {
      for (let i = 0; i < validators.length; i++) {
        const error = validators[i](value);
        if (error) {
          return error;
        }
      }
      return null;
    };
  },

  /**
   * Valida que el campo no esté vacío.
   * @param value El valor a validar.
   * @returns Mensaje de error si está vacío, o null si es válido.
   */
  required(value: string): string | null {
    return value.trim() !== '' ? null : 'Este campo es requerido';
  },


  /**
   * Valida que el valor tenga un formato de correo electrónico válido.
   * @param value El valor a validar.
   * @returns Mensaje de error si el formato no es válido, o null si es válido.
   */
  email(value: string): string | null {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailPattern.test(value) ? null : 'Correo electrónico no válido';
  },

};
