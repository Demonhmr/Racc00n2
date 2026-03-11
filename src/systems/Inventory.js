export class Inventory {
    constructor() {
        this.resources = {
            wood: 0,
            glass: 0,
            herbs: 0
        };
        this.items = {
            syringes: 5 // Start with some ammo
        };
    }

    addResource(type, amount = 1) {
        if (this.resources[type] !== undefined) {
            this.resources[type] += amount;
            return true;
        }
        return false;
    }

    removeResource(type, amount = 1) {
        if (this.resources[type] !== undefined && this.resources[type] >= amount) {
            this.resources[type] -= amount;
            return true;
        }
        return false;
    }

    addItem(type, amount = 1) {
        if (this.items[type] !== undefined) {
            this.items[type] += amount;
            return true;
        }
        return false;
    }

    removeItem(type, amount = 1) {
        if (this.items[type] !== undefined && this.items[type] >= amount) {
            this.items[type] -= amount;
            return true;
        }
        return false;
    }

    canCraftSyringe() {
        // Simplified recipe for Phase 3 MVP: 1 Wood = 1 Syringe
        return this.resources.wood >= 1;
    }

    craftSyringe() {
        if (this.canCraftSyringe()) {
            this.removeResource('wood', 1);
            this.addItem('syringes', 1);
            return true;
        }
        return false;
    }
}
