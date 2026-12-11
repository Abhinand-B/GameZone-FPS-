const checkCompatibility = (components) => {

    const errors = [];
    const warnings = [];

    const getComponent = (category) => {
        return components.find(
            item => item.category?.toLowerCase() === category.toLowerCase()
        );
    };

    const getNumber = (value) => {
        if (value === undefined || value === null) return 0;

        const number = parseFloat(value.toString());

        return isNaN(number) ? 0 : number;
    };

    const cpu = getComponent("CPU");
    const motherboard = getComponent("Motherboard");
    const ram = getComponent("RAM");
    const gpu = getComponent("GPU");
    const psu = getComponent("PSU");
    const cabinet = getComponent("Cabinet");


    // 1. CPU and Motherboard

    if (cpu && motherboard) {

        const cpuSocket = cpu.specifications?.socket;
        const boardSocket = motherboard.specifications?.socket;

        if (cpuSocket && boardSocket) {

            if (cpuSocket.toUpperCase() !== boardSocket.toUpperCase()) {

                errors.push({
                    components: ["CPU", "Motherboard"],
                    message: `CPU socket ${cpuSocket} does not match motherboard socket ${boardSocket}.`
                });

            }

        } else {

            warnings.push({
                components: ["CPU", "Motherboard"],
                message: "Unable to verify CPU and motherboard socket compatibility."
            });

        }
    }


    // 2. RAM and Motherboard

    if (ram && motherboard) {

        const ramType =
            ram.specifications?.memoryType ||
            ram.specifications?.type;

        const boardRamType = motherboard.specifications?.memoryType;

        if (ramType && boardRamType) {

            if (ramType.toUpperCase() !== boardRamType.toUpperCase()) {

                errors.push({
                    components: ["RAM", "Motherboard"],
                    message: `${ramType} RAM is incompatible with your ${boardRamType} motherboard.`
                });

            }

        } else {

            warnings.push({
                components: ["RAM", "Motherboard"],
                message: "Unable to verify RAM compatibility."
            });

        }
    }


    // 3. PSU compatibility

    if (psu) {

        const psuWattage = getNumber(psu.specifications?.wattage);

        const cpuPower = getNumber(cpu?.specifications?.tdp);

        const gpuPower = getNumber(
            gpu?.specifications?.tdp ||
            gpu?.specifications?.powerConsumption
        );

        const recommendedPSU = getNumber(
            gpu?.specifications?.recommendedPSU
        );

        if (!psuWattage) {

            warnings.push({
                components: ["PSU"],
                message: "PSU wattage information is missing."
            });

        } else {

            const calculatedPower = (cpuPower + gpuPower) * 1.5;

            const requiredPower = Math.max(
                calculatedPower,
                recommendedPSU
            );

            if (requiredPower > 0 && psuWattage < requiredPower) {

                errors.push({
                    components: ["PSU"],
                    message: `Your selected PSU is insufficient. Recommended minimum: ${Math.ceil(requiredPower)}W.`
                });

            }
        }
    }


    // 4. Cabinet and Motherboard

    if (cabinet && motherboard) {

        const supportedBoards =
            cabinet.specifications?.motherboardSupport;

        const boardFormFactor =
            motherboard.specifications?.formFactor;

        if (
            supportedBoards &&
            boardFormFactor &&
            !supportedBoards.toLowerCase().includes("verify")
        ) {

            const supportedList = supportedBoards
                .split(",")
                .map(item => item.trim().toLowerCase());

            if (!supportedList.includes(boardFormFactor.toLowerCase())) {

                errors.push({
                    components: ["Cabinet", "Motherboard"],
                    message: `Your cabinet does not support ${boardFormFactor} motherboards.`
                });

            }

        } else {

            warnings.push({
                components: ["Cabinet", "Motherboard"],
                message: "Unable to verify cabinet and motherboard compatibility."
            });

        }
    }


    return {
        compatible: errors.length === 0,
        errors,
        warnings
    };

};

module.exports = checkCompatibility;