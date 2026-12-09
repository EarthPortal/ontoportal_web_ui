import {Controller} from "@hotwired/stimulus"

export default class extends Controller {
    static targets = ['ontology', 'table', 'exit', 'form', 'frame']
    static values = {
        id: String,
        selectAll: String,
        unselectAll: String
      }
    syncPortals(event){
        const link = event.currentTarget
        const form = this.element.closest('form')
        if (!form || !link) return
        const portals = Array.from(form.querySelectorAll('input[name="portals[]"]:checked')).map(input => input.value)
        const url = new URL(link.href, window.location.origin)
        url.searchParams.set('portals', portals.join(','))
        link.href = url.toString()
    }
    input(event){
        this.change(event)
    }
    change(event){
        if (event.target && event.target.name === 'portals[]') {
            this.#reloadModal()
            return
        }
        const formData = new FormData(this.formTarget);
        const url = this.frameTarget.getAttribute('src').split('?')[0];
        this.frameTarget.src = url + '?' + new URLSearchParams(formData).toString();
        this.#updateTableNumbers(event)
    }

    #reloadModal(){
        const modalFrame = document.getElementById('application_modal_content')
        if (!modalFrame) return
        const portals = Array.from(this.formTarget.querySelectorAll('input[name="portals[]"]:checked')).map(input => input.value)
        const url = new URL('/ontologies_selector', window.location.origin)
        url.searchParams.set('id', this.idValue)
        url.searchParams.set('portals', portals.join(','))
        modalFrame.src = url.toString()
    }
    selectall(event) {
        const selectText = `\n${this.selectAllValue}\n`;
        const unselectText = `\n${this.unselectAllValue}\n`;
        const isChecked = event.target.innerHTML === unselectText;
        const newInnerHTML = isChecked ? selectText : unselectText;
        for (const target of this.ontologyTargets) {
            target.querySelector('input').checked = !isChecked;
        }
        event.target.innerHTML = newInnerHTML;
    }
    apply() {
        const select = document.getElementById(`select_${this.idValue}`);
        const tsControl = document.getElementById(`select_${this.idValue}-ts-control`);
        const values = this.#selectedOntologies(this.ontologyTargets);
        for (const value of values) {
            tsControl.value = value;
            tsControl.dispatchEvent(new Event('input', {bubbles: true}));
            let selectorVal = select.parentNode.querySelector(`div[data-value="${value}"]`)
            if (selectorVal) {
                selectorVal.click();
            } else {
                select.tomselect.addOption({value: value.name, text: value.name});
                select.tomselect.addItem(value.name)
                selectorVal = select.parentNode.querySelector(`div[data-value="${value.name}"]`)
                selectorVal.click();
            }
        }
        this.#syncPortalsToPage();
        this.exitTarget.click();
    }

    #syncPortalsToPage() {
        const modalPortals = new Set(
            Array.from(this.formTarget.querySelectorAll('input[name="portals[]"]:checked')).map(input => input.value)
        );
        document.querySelectorAll('input[name="portals[]"]').forEach(input => {
            if (this.element.contains(input)) return;
            const shouldCheck = modalPortals.has(input.value);
            if (input.checked !== shouldCheck) {
                input.checked = shouldCheck;
                input.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    }
    clear() {
        const selectedItems = document.getElementById(`select_${this.idValue}`).parentNode.querySelectorAll('a');
        selectedItems.forEach(item => {
            item.click();
        });
    }
    
    #selectedOntologies(ontologies) {
        return ontologies
            .filter(ontology => ontology.querySelector('input').checked)
            .map(ontology => {
                const input = ontology.querySelector('input');
                return {name: input.name, value: input.value};
            });
    }
    
    #updateTableNumbers() {
        const navItems = Array.from(this.tableTarget.querySelectorAll('.nav-item'));
        navItems.forEach(item => this.#updateNavItemCount(item));
    }
    
    #updateNavItemCount(navItem) {
        const tabPane = this.tableTarget.querySelector(`.tab-pane${navItem.getAttribute('data-target')}`);
        const inputs = tabPane.querySelectorAll('input');
        const count = Array.from(inputs).filter(input => input.checked).length;
        const itemTitleElement = navItem.querySelector('a');
        let itemTitle = itemTitleElement.innerHTML.trim();
        const regex = /\(\d+\)/;
        if (itemTitle.endsWith(")")) {
            itemTitleElement.innerHTML = itemTitle.replace(regex, `(${count})`);
        } else {
            itemTitleElement.innerHTML = `${itemTitle} (${count})`;
        }
        if (count === 0) {
            itemTitleElement.innerHTML = itemTitle.replace(regex, '').trim();
        }
    }  
}