// import from src modules folder
import DataList from './datalist.js';

// get listed inputs from local storage
export default class display {
  static currentFilter = 'all'; 

  static getToDoListFromStorage = () => {
    let toDoLists;
    if (JSON.parse(localStorage.getItem('LocalDataList')) === null) {
      toDoLists = [];
    } else {
      toDoLists = JSON.parse(localStorage.getItem('LocalDataList'));
    }
    return toDoLists;
  };

  static addListToStorage = (toDoLists) => {
    const item = JSON.stringify(toDoLists);
    localStorage.setItem('LocalDataList', item);
  };

  static newIndexNum = (toDoLists) => {
    toDoLists.forEach((item, i) => {
      item.index = i + 1;
    });
  }

  static deleteListData = (id) => {
    let toDoLists = this.getToDoListFromStorage();
    const ListItemToDelete = toDoLists[id];
    toDoLists = toDoLists.filter((item) => item !== ListItemToDelete);
    this.newIndexNum(toDoLists);
    this.addListToStorage(toDoLists);
  };

  static ListInputUpdate = (newDescription, id) => {
    const toDoLists = this.getToDoListFromStorage();
    const updateList = toDoLists[id];
    toDoLists.forEach((item) => {
      if (item === updateList) {
        item.description = newDescription;
      }
    });
    this.addListToStorage(toDoLists);
    this.showLists();
  };

  static removeToDoListBtn = () => {
    document.querySelectorAll('.remove_btn').forEach((button) => button.addEventListener('click', (event) => {
      event.preventDefault();
      let id;
      if (button.id > 0) {
        id = button.id - 1;
      } else {
        id = 0;
      }
      this.deleteListData(id);
      this.showLists();
    }));
  };

  // section created dynamically
  static toDoListsHtml = ({ description, index }, statusCheck, statusCompleted) => {
    const ul = document.createElement('ul');
    ul.className = 'to-do';
    ul.innerHTML = `
      <li><input class="checkbox" id="${index}" type="checkbox" ${statusCheck}></li> 
      <li><input id="LIST${index}" type="text" class="text ${statusCompleted}" value="${description}" readonly></li>
      <li class="remove-edit">
        <button class="edit_list_btn" id="${index}"><i class="fa fa-ellipsis-v icon"></i></button>
        <button class="remove_btn" id="${index}"><i class="fa fa-trash-can icon"></i></button>
      </li>
    `;
    return ul;
  }

  static getFilteredLists = () => {
    const toDoLists = this.getToDoListFromStorage();
    switch(this.currentFilter) {
      case 'active':
        return toDoLists.filter(item => !item.completed);
      case 'completed':
        return toDoLists.filter(item => item.completed);
      default:
        return toDoLists;
    }
  }

  static showLists = () => {
    const filteredLists = this.getFilteredLists();
    document.querySelector('.toDoListContainer').innerHTML = '';
    
    filteredLists.forEach((item) => {
      let statusCheck;
      let statusCompleted;
      if (item.completed === true) {
        statusCheck = 'checked';
        statusCompleted = 'completed';
      } else {
        statusCheck = '';
        statusCompleted = '';
      }
      document.querySelector('.toDoListContainer').appendChild(this.toDoListsHtml(item, statusCheck, statusCompleted));
    });

    this.removeToDoListBtn();
    this.editListBtnEvent();
    this.updateListBtnEvent();

    const event = new Event('listUpdated');
    document.dispatchEvent(event);
  };

  static addLists = (description) => {
    const toDoLists = this.getToDoListFromStorage();
    const index = toDoLists.length + 1;
    const newtask = new DataList(description, false, index);
    toDoLists.push(newtask);
    this.addListToStorage(toDoLists);
    this.showLists();
  }

  static updateListBtnEvent = () => {
    document.querySelectorAll('.text').forEach((input) => input.addEventListener('keypress', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        const inputListId = 'LIST';
        const ListIdSelected = event.currentTarget.id;
        let listID;

        if (!ListIdSelected.includes('LIST')) {
          listID = inputListId.concat(ListIdSelected);
        } else {
          listID = ListIdSelected;
        }

        document.getElementById(listID).setAttribute('readonly', 'readonly');
        this.ListInputUpdate(document.getElementById(listID).value, (Number(listID.replace('LIST', '')) - 1));
      }
    }));
  }

  static editListBtnEvent = () => {
    let previousList = null;
    document.querySelectorAll('.edit_list_btn').forEach((button) => button.addEventListener('click', (event) => {
      event.preventDefault();
      const inputListId = 'LIST';
      const ListIdSelected = event.currentTarget.id;
      let listID;

      if (!ListIdSelected.includes('LIST')) {
        listID = inputListId.concat(ListIdSelected);
      } else {
        listID = ListIdSelected;
      }

      if (previousList !== null) {
        previousList.getElementById(listID).removeAttribute('readonly');
      }

      const listItem = event.target.closest('li');
      previousList = listItem;
      const ulItem = event.target.closest('ul');

      listItem.style.background = 'rgb(230, 230, 184)';
      ulItem.style.background = 'rgb(230, 230, 184)';

      document.getElementById(listID).removeAttribute('readonly');
      document.getElementById(listID).focus();
      document.getElementById(listID).style.background = 'rgb(230, 230, 184)';
      listItem.querySelector('.edit_list_btn').style.display = 'none';
      listItem.querySelector('.remove_btn').style.display = 'block';
    }));
  };

  static setFilter = (filter) => {
    this.currentFilter = filter;
    this.showLists();
    this.updateFilterButtons();
  }

  static updateFilterButtons = () => {
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`[data-filter="${this.currentFilter}"]`).classList.add('active');
  }
}