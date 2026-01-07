const crypto = require('crypto');

/**
 * Normaliza un string eliminando tildes, ñ y caracteres especiales.
 * @param {string} str 
 * @returns {string} lowercased normalized string
 */
const normalizeString = (str) => {
    return str
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // Eliminar diacríticos
        .replace(/ñ/g, "n")
        .replace(/Ñ/g, "N")
        .replace(/[^a-zA-Z0-9]/g, "") // Solo alfanuméricos
        .toLowerCase();
};

/**
 * Genera una contraseña segura de 12 caracteres.
 * Formato: [10 MAYÚS/NÚM] + [@] + [1 minúscula]
 * Ej: XJ82K9L1P0@a
 */
const generatePassword = () => {
    const uppers = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const allChars = uppers + numbers;
    const lowerChars = 'abcdefghijklmnopqrstuvwxyz';

    let part1Array = [];
    
    // Garantizar al menos un número
    part1Array.push(numbers.charAt(Math.floor(Math.random() * numbers.length)));
    
    // Llenar los 9 restantes
    for (let i = 0; i < 9; i++) {
        part1Array.push(allChars.charAt(Math.floor(Math.random() * allChars.length)));
    }

    // Mezclar para que el número no esté siempre al inicio
    part1Array = part1Array.sort(() => Math.random() - 0.5);
    
    const part1 = part1Array.join('');
    const part2 = '@';
    const part3 = lowerChars.charAt(Math.floor(Math.random() * lowerChars.length));

    return `${part1}${part2}${part3}`;
};

/**
 * Genera el user de Active Directory / Email Corporativo
 * @param {string} nombres 
 * @param {string} apellidos 
 */
const generateCorporateUser = (nombres, apellidos, attempt = 1) => {
    const n = normalizeString(nombres);
    const a = normalizeString(apellidos); // apellido completo normalizado
    
    // Separar apellidos
    const apellidoPartes = apellidos.split(' ');
    const apellidoPaterno = normalizeString(apellidoPartes[0]);
    const apellidoMaterno = apellidoPartes.length > 1 ? normalizeString(apellidoPartes[1]) : '';

    // Intento 1: inicial_nombre + apellido_paterno
    if (attempt === 1) {
        return `${n.charAt(0)}${apellidoPaterno}`;
    }

    // Intento 2: inicial_nombre + apellido_paterno + inicial_apellido_materno
    if (attempt === 2) {
        const inicialMaterno = apellidoMaterno ? apellidoMaterno.charAt(0) : 'x';
        return `${n.charAt(0)}${apellidoPaterno}${inicialMaterno}`;
    }

    // Intento 3+: inicial_nombre + apellido_paterno + numero (attempt - 2)
    // Ej: attempt 3 -> jsmith1
    return `${n.charAt(0)}${apellidoPaterno}${attempt - 2}`;
}

module.exports = {
    normalizeString,
    generatePassword,
    generateCorporateUser
};
