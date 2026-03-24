// 全局变量
let currentDate = new Date();
let selectedDate = null;
let dailyData = JSON.parse(localStorage.getItem('dailyData')) || {};

// 初始化日历
function initCalendar() {
    renderCalendar(currentDate);
    setupEventListeners();
}

// 渲染日历
function renderCalendar(date) {
    const calendarGrid = document.getElementById('calendar-grid');
    const currentMonthEl = document.getElementById('current-month');

    // 清空日历网格
    calendarGrid.innerHTML = '';

    // 设置当前月份标题
    const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
    currentMonthEl.textContent = `${date.getFullYear()}年 ${monthNames[date.getMonth()]}`;

    // 获取当月第一天是星期几
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).getDay();

    // 获取当月的天数
    const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

    // 添加上个月的占位符
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.classList.add('calendar-day', 'empty');
        calendarGrid.appendChild(emptyDay);
    }

    // 添加当月的日期
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const dayEl = document.createElement('div');
        dayEl.classList.add('calendar-day');

        // 检查是否是今天
        if (day === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear()) {
            dayEl.classList.add('today');
        }

        // 检查是否有数据
        const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        if (dailyData[dateKey]) {
            const indicators = document.createElement('div');
            indicators.classList.add('day-indicators');

            // 添加心情指示器
            if (dailyData[dateKey].moodRecords && dailyData[dateKey].moodRecords.length > 0) {
                const allMoods = dailyData[dateKey].moodRecords.flatMap(record => record.moods);
                const uniqueMoods = [...new Set(allMoods)];
                indicators.innerHTML += `😶 ${uniqueMoods.join(', ')} `;
            }

            // 添加药物指示器
            if (dailyData[dateKey].medicine === 'yes') {
                indicators.innerHTML += `💊 `;
            }

            dayEl.appendChild(indicators);
        }

        // 添加日期数字
        const dayNumber = document.createElement('div');
        dayNumber.classList.add('day-number');
        dayNumber.textContent = day;
        dayEl.appendChild(dayNumber);

        // 添加点击事件
        dayEl.addEventListener('click', () => selectDay(day, date));

        calendarGrid.appendChild(dayEl);
    }
}

// 选择日期
function selectDay(day, date) {
    // 移除之前选中的日期
    const previousSelected = document.querySelector('.calendar-day.selected');
    if (previousSelected) {
        previousSelected.classList.remove('selected');
    }

    // 标记当前选中的日期
    const dayElements = document.querySelectorAll('.calendar-day');
    dayElements.forEach(el => {
        if (el.querySelector('.day-number') && el.querySelector('.day-number').textContent == day) {
            el.classList.add('selected');
        }
    });

    // 设置选中的日期
    selectedDate = new Date(date.getFullYear(), date.getMonth(), day);
    const dateKey = formatDate(selectedDate);

    // 更新日期详情
    document.getElementById('selected-date').textContent = `选择日期: ${selectedDate.getFullYear()}年${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日`;

    // 加载保存的数据
    loadDayData(dateKey);
}

// 加载日期数据
function loadDayData(dateKey) {
    const data = dailyData[dateKey] || {};

    // 加载作息时间
    document.getElementById('wake-up-time').value = data.wakeUpTime || '';
    document.getElementById('sleep-time').value = data.sleepTime || '';

    // 加载心情时间
    document.getElementById('mood-time').value = '';

    // 加载不舒服选项
    document.querySelectorAll('input[name="discomfort"]').forEach(radio => {
        radio.checked = radio.value === data.discomfort;
    });

    // 显示/隐藏不舒服类型选择
    const discomfortSection = document.getElementById('discomfort-type-section');
    const severitySection = document.getElementById('discomfort-severity-section');

    if (data.discomfort === 'yes') {
        discomfortSection.style.display = 'block';

        // 重置所有标签和按钮的选中状态
        document.querySelectorAll('.discomfort-tag').forEach(tag => tag.classList.remove('selected'));
        document.querySelectorAll('.severity-btn').forEach(btn => btn.classList.remove('selected'));

        // 处理不舒服类型标签和严重程度
        let discomfortTypes = [];

        if (data.discomfortType) {
            // 检查discomfortType是对象还是数组
            if (typeof data.discomfortType === 'object' && !Array.isArray(data.discomfortType)) {
                // 如果是对象，遍历每个类型
                Object.entries(data.discomfortType).forEach(([type, severity]) => {
                    discomfortTypes.push(type);
                    // 选中对应的不舒服类型标签
                    const selectedTag = document.querySelector(`.discomfort-tag[data-type="${type}"]`);
                    if (selectedTag) {
                        selectedTag.classList.add('selected');

                        // 显示对应的严重程度选项
                        const severitySection = document.querySelector(`.severity-section[data-type="${type}"]`);
                        if (severitySection) {
                            severitySection.style.display = 'block';

                            // 选中对应的严重程度按钮
                            if (severity) {
                                const selectedBtn = document.querySelector(`.severity-btn[data-type="${type}"][data-severity="${severity}"]`);
                                if (selectedBtn) {
                                    selectedBtn.classList.add('selected');
                                }
                            }
                        }
                    }
                });
            } else {
                // 如果是数组（旧格式），兼容处理
                discomfortTypes = Array.isArray(data.discomfortType) ? data.discomfortType : (data.discomfortType ? [data.discomfortType] : []);
                discomfortTypes.forEach(type => {
                    const selectedTag = document.querySelector(`.discomfort-tag[data-type="${type}"]`);
                    if (selectedTag) {
                        selectedTag.classList.add('selected');

                        // 显示对应的严重程度选项
                        const severitySection = document.querySelector(`.severity-section[data-type="${type}"]`);
                        if (severitySection) {
                            severitySection.style.display = 'block';
                        }
                    }
                });
            }
        }

        // 显示/隐藏其他输入框
        const discomfortOther = document.getElementById('discomfort-other');
        if (discomfortTypes.includes('其他')) {
            discomfortOther.style.display = 'block';
            discomfortOther.value = data.discomfortOther || '';
        } else {
            discomfortOther.style.display = 'none';
            discomfortOther.value = '';
        }

        // 更新信息摘要
        updateDiscomfortSummary();
    } else {
        discomfortSection.style.display = 'none';
        severitySection.style.display = 'none';
        document.getElementById('discomfort-other').style.display = 'none';
        document.getElementById('discomfort-other').value = '';
        // 更新信息摘要
        document.getElementById('discomfort-info').textContent = '暂无选择';
    }

    // 加载药物选项
    document.querySelectorAll('input[name="medicine"]').forEach(radio => {
        radio.checked = radio.value === data.medicine;
    });

    // 显示/隐藏药物类型选择
    const medicineSection = document.getElementById('medicine-type-section');
    if (data.medicine === 'yes') {
        medicineSection.style.display = 'block';

        // 重置所有药物标签的选中状态
        document.querySelectorAll('.medicine-tag').forEach(tag => tag.classList.remove('selected'));

        // 选中对应的药物标签
        if (data.medicineType) {
            const medicineTypes = Array.isArray(data.medicineType) ? data.medicineType : [data.medicineType];
            medicineTypes.forEach(type => {
                const selectedTag = document.querySelector(`.medicine-tag[data-type="${type}"]`);
                if (selectedTag) {
                    selectedTag.classList.add('selected');
                }
            });
        }

        // 显示/隐藏其他输入框
        const medicineOther = document.getElementById('medicine-other');
        const otherTag = document.querySelector('.medicine-tag[data-type="其他"].selected');
        if (otherTag) {
            medicineOther.style.display = 'block';
            medicineOther.value = data.medicineOther || '';
        } else {
            medicineOther.style.display = 'none';
            medicineOther.value = '';
        }

        // 更新信息摘要
        updateMedicineSummary();
    } else {
        medicineSection.style.display = 'none';
        document.getElementById('medicine-other').style.display = 'none';
        document.getElementById('medicine-other').value = '';
        // 更新信息摘要
        document.getElementById('medicine-info').textContent = '暂无选择';
    }

    // 加载吃喝
    document.getElementById('breakfast').value = data.breakfast || '';
    document.getElementById('lunch').value = data.lunch || '';
    document.getElementById('dinner').value = data.dinner || '';
    document.getElementById('other-food').value = data.otherFood || '';

    // 加载心情记录
    renderMoodRecords(data.moodRecords || []);

    // 重置当前心情选择
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    document.getElementById('mood-note').value = '';
}

// 保存日期数据
function saveDayData() {
    if (!selectedDate) return;

    const dateKey = formatDate(selectedDate);

    // 获取不舒服类型和严重程度
    const selectedDiscomfortTags = document.querySelectorAll('.discomfort-tag.selected');
    const discomfortType = {};

    selectedDiscomfortTags.forEach(tag => {
        const type = tag.dataset.type;
        const selectedSeverityBtn = document.querySelector(`.severity-btn[data-type="${type}"].selected`);
        discomfortType[type] = selectedSeverityBtn?.dataset.severity || '';
    });

    const discomfortOther = document.getElementById('discomfort-other').value;

    // 获取药物类型
    const selectedMedicineTags = document.querySelectorAll('.medicine-tag.selected');
    const medicineType = Array.from(selectedMedicineTags).map(tag => tag.dataset.type);
    const medicineOther = document.getElementById('medicine-other').value;

    dailyData[dateKey] = {
        wakeUpTime: document.getElementById('wake-up-time').value,
        sleepTime: document.getElementById('sleep-time').value,
        moodRecords: dailyData[dateKey]?.moodRecords || [],
        breakfast: document.getElementById('breakfast').value,
        lunch: document.getElementById('lunch').value,
        dinner: document.getElementById('dinner').value,
        otherFood: document.getElementById('other-food').value,
        discomfort: document.querySelector('input[name="discomfort"]:checked')?.value,
        discomfortType: discomfortType,
        discomfortOther: discomfortOther,
        medicine: document.querySelector('input[name="medicine"]:checked')?.value,
        medicineType: medicineType,
        medicineOther: medicineOther
    };

    // 保存到本地存储
    localStorage.setItem('dailyData', JSON.stringify(dailyData));

    // 重新渲染日历以更新指示器
    renderCalendar(currentDate);

    // 显示保存成功提示
    alert('保存成功！');
}

// 格式化日期为 YYYY-MM-DD
function formatDate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// 添加心情记录
function addMoodRecord() {
    if (!selectedDate) return;

    const selectedMoods = Array.from(document.querySelectorAll('.mood-btn.selected')).map(btn => btn.dataset.mood);
    const moodNote = document.getElementById('mood-note').value;

    if (selectedMoods.length === 0) {
        alert('请至少选择一个心情！');
        return;
    }

    const dateKey = formatDate(selectedDate);
    if (!dailyData[dateKey]) {
        dailyData[dateKey] = {};
    }

    if (!dailyData[dateKey].moodRecords) {
        dailyData[dateKey].moodRecords = [];
    }

    // 获取用户选择的时间，如果没有选择则使用当前时间
    let moodTime = document.getElementById('mood-time').value;
    if (!moodTime) {
        const now = new Date();
        moodTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    }

    dailyData[dateKey].moodRecords.push({
        time: moodTime,
        moods: selectedMoods,
        note: moodNote
    });

    // 清空当前选择
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    document.getElementById('mood-time').value = '';
    document.getElementById('mood-note').value = '';

    // 重新渲染心情记录列表
    renderMoodRecords(dailyData[dateKey].moodRecords);

    // 保存到本地存储
    localStorage.setItem('dailyData', JSON.stringify(dailyData));

    // 重新渲染日历以更新指示器
    renderCalendar(currentDate);

    // 如果当前在查看记录界面，自动刷新记录列表
    const recordsView = document.getElementById('records-view');
    if (recordsView && recordsView.style.display !== 'none') {
        displayRecords();
    }
}

// 删除心情记录
function deleteMoodRecord(index) {
    if (!selectedDate) return;

    const dateKey = formatDate(selectedDate);
    if (!dailyData[dateKey] || !dailyData[dateKey].moodRecords) {
        return;
    }

    dailyData[dateKey].moodRecords.splice(index, 1);

    // 重新渲染心情记录列表
    renderMoodRecords(dailyData[dateKey].moodRecords);

    // 保存到本地存储
    localStorage.setItem('dailyData', JSON.stringify(dailyData));

    // 重新渲染日历以更新指示器
    renderCalendar(currentDate);
}

// 渲染心情记录列表
function renderMoodRecords(records) {
    const recordsList = document.getElementById('mood-records-list');
    recordsList.innerHTML = '';

    if (records.length === 0) {
        recordsList.innerHTML = '<p style="color: #666; font-size: 0.9em;">暂无心情记录</p>';
        return;
    }

    records.forEach((record, index) => {
        const recordItem = document.createElement('div');
        recordItem.classList.add('mood-record-item');

        const content = document.createElement('div');
        content.classList.add('mood-record-content');

        const time = document.createElement('div');
        time.classList.add('mood-record-time');
        time.textContent = `时间: ${record.time}`;

        const moods = document.createElement('div');
        moods.classList.add('mood-record-moods');
        moods.textContent = `心情: ${record.moods.join(', ')}`;

        content.appendChild(time);
        content.appendChild(moods);

        if (record.note) {
            const note = document.createElement('div');
            note.classList.add('mood-record-note');
            note.textContent = `备注: ${record.note}`;
            content.appendChild(note);
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.classList.add('delete-record-btn');
        deleteBtn.textContent = '删除';
        deleteBtn.addEventListener('click', () => deleteMoodRecord(index));

        recordItem.appendChild(content);
        recordItem.appendChild(deleteBtn);
        recordsList.appendChild(recordItem);
    });
}

// 设置事件监听器
function setupEventListeners() {
    // 月份切换
    document.getElementById('prev-month').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar(currentDate);
    });

    document.getElementById('next-month').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar(currentDate);
    });



    // 心情按钮（支持多选）
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.toggle('selected');
        });
    });

    // 添加心情记录按钮
    document.getElementById('add-mood-record').addEventListener('click', addMoodRecord);

    // 不舒服选项变化
    document.querySelectorAll('input[name="discomfort"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const discomfortSection = document.getElementById('discomfort-type-section');
            if (e.target.value === 'yes') {
                discomfortSection.style.display = 'block';
            } else {
                discomfortSection.style.display = 'none';
                // 重置所有选择
                document.querySelectorAll('.discomfort-tag').forEach(tag => tag.classList.remove('selected'));
                document.querySelectorAll('.severity-btn').forEach(btn => btn.classList.remove('selected'));
                document.getElementById('discomfort-severity-section').style.display = 'none';
                document.getElementById('discomfort-other').style.display = 'none';
                document.getElementById('discomfort-other').value = '';
            }
        });
    });

    // 不舒服类型标签点击事件
    document.querySelectorAll('.discomfort-tag').forEach(tag => {
        tag.addEventListener('click', () => {
            // 切换当前标签的选中状态（支持多选）
            tag.classList.toggle('selected');

            // 显示/隐藏对应的严重程度选项
            const type = tag.dataset.type;
            const severitySection = document.querySelector(`.severity-section[data-type="${type}"]`);
            if (tag.classList.contains('selected')) {
                severitySection.style.display = 'block';
            } else {
                severitySection.style.display = 'none';
                // 当取消选择标签时，重置对应的严重程度选择
                document.querySelectorAll(`.severity-btn[data-type="${type}"]`).forEach(btn => btn.classList.remove('selected'));
            }

            // 处理其他选项
            const discomfortOther = document.getElementById('discomfort-other');
            const otherTag = document.querySelector('.discomfort-tag[data-type="其他"].selected');
            if (otherTag) {
                discomfortOther.style.display = 'block';
            } else {
                discomfortOther.style.display = 'none';
                discomfortOther.value = '';
            }

            // 更新信息摘要
            updateDiscomfortSummary();
        });
    });

    // 更新不舒服信息摘要
    function updateDiscomfortSummary() {
        const discomfortInfo = document.getElementById('discomfort-info');
        const selectedDiscomfortTags = document.querySelectorAll('.discomfort-tag.selected');
        const discomfortOther = document.getElementById('discomfort-other');

        if (selectedDiscomfortTags.length === 0) {
            discomfortInfo.textContent = '暂无选择';
            return;
        }

        let summary = '';

        // 遍历每个选中的不舒服类型
        selectedDiscomfortTags.forEach(tag => {
            const type = tag.dataset.type;
            const selectedSeverityBtn = document.querySelector(`.severity-btn[data-type="${type}"].selected`);
            const severity = selectedSeverityBtn?.dataset.severity || '未选择';

            summary += `${type}: ${severity}<br>`;
        });

        // 添加其他原因
        const otherTag = document.querySelector('.discomfort-tag[data-type="其他"].selected');
        if (otherTag && discomfortOther.value) {
            summary += `其他原因: ${discomfortOther.value}`;
        }

        discomfortInfo.innerHTML = summary;
    }

    // 严重程度选项点击事件
    document.querySelectorAll('.severity-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.type;
            // 移除当前类型的所有严重程度按钮的选中状态
            document.querySelectorAll(`.severity-btn[data-type="${type}"]`).forEach(b => b.classList.remove('selected'));
            // 添加当前按钮的选中状态
            btn.classList.add('selected');
            // 更新信息摘要
            updateDiscomfortSummary();
        });
    });

    // 药物选项变化
    document.querySelectorAll('input[name="medicine"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const medicineSection = document.getElementById('medicine-type-section');
            if (e.target.value === 'yes') {
                medicineSection.style.display = 'block';
            } else {
                medicineSection.style.display = 'none';
                // 重置所有药物标签的选中状态
                document.querySelectorAll('.medicine-tag').forEach(tag => tag.classList.remove('selected'));
                document.getElementById('medicine-other').style.display = 'none';
                document.getElementById('medicine-other').value = '';
                // 更新信息摘要
                document.getElementById('medicine-info').textContent = '暂无选择';
            }
        });
    });

    // 更新药物信息摘要
    function updateMedicineSummary() {
        const medicineInfo = document.getElementById('medicine-info');
        const selectedMedicineTags = document.querySelectorAll('.medicine-tag.selected');
        const medicineOther = document.getElementById('medicine-other');

        if (selectedMedicineTags.length === 0) {
            medicineInfo.textContent = '暂无选择';
            return;
        }

        const medicineTypes = Array.from(selectedMedicineTags).map(tag => tag.dataset.type);
        const otherText = medicineOther.value || '';

        let summary = `药物类型: ${medicineTypes.join('、')}`;

        if (medicineTypes.includes('其他') && otherText) {
            summary += ` (${otherText})`;
        }

        medicineInfo.textContent = summary;
    }

    // 药物标签点击事件
    document.querySelectorAll('.medicine-tag').forEach(tag => {
        tag.addEventListener('click', () => {
            // 切换当前标签的选中状态（支持多选）
            tag.classList.toggle('selected');

            // 处理其他选项
            const medicineOther = document.getElementById('medicine-other');
            const otherTag = document.querySelector('.medicine-tag[data-type="其他"].selected');
            if (otherTag) {
                medicineOther.style.display = 'block';
            } else {
                medicineOther.style.display = 'none';
                medicineOther.value = '';
            }

            // 更新信息摘要
            updateMedicineSummary();
        });
    });

    // 其他原因输入框变化事件
    document.getElementById('discomfort-other').addEventListener('input', updateDiscomfortSummary);

    // 其他药物输入框变化事件
    document.getElementById('medicine-other').addEventListener('input', updateMedicineSummary);

    // 食物选项按钮点击事件
    document.querySelectorAll('.food-option-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.dataset.category;
            const food = btn.dataset.food;
            const input = document.getElementById(category);

            // 准备要添加的内容，包含食物类型和括号
            const foodWithBracket = food + '()';

            // 如果输入框已有内容，添加逗号分隔
            if (input.value) {
                input.value += ', ' + foodWithBracket;
            } else {
                input.value = foodWithBracket;
            }

            // 聚焦到输入框并将光标移动到括号内
            input.focus();
            const position = input.value.length - 1;
            input.setSelectionRange(position, position);
        });
    });

    // 保存按钮
    document.getElementById('save-day').addEventListener('click', saveDayData);

    // 查看记录按钮点击事件
    document.getElementById('view-records').addEventListener('click', () => {
        toggleRecordsView(true);
        generateMonthOptions();
        displayRecords();
    });

    // 关闭记录按钮点击事件
    document.getElementById('close-records').addEventListener('click', () => {
        toggleRecordsView(false);
    });

    // 月份选择变化事件
    document.getElementById('records-month').addEventListener('change', displayRecords);

    // 切换记录查看界面显示/隐藏
    function toggleRecordsView(show) {
        const recordsView = document.getElementById('records-view');
        const calendarGrid = document.getElementById('calendar-grid');
        const dayDetails = document.getElementById('day-details');

        if (show) {
            recordsView.style.display = 'block';
            calendarGrid.style.display = 'none';
            dayDetails.style.display = 'none';
        } else {
            recordsView.style.display = 'none';
            calendarGrid.style.display = 'grid';
            dayDetails.style.display = 'block';
        }
    }

    // 生成月份选项
    function generateMonthOptions() {
        const select = document.getElementById('records-month');
        select.innerHTML = '';

        // 从LocalStorage获取所有记录的日期
        const dailyData = JSON.parse(localStorage.getItem('dailyData') || '{}');
        const months = new Set();

        // 收集所有有记录的月份
        Object.keys(dailyData).forEach(dateKey => {
            const month = dateKey.substring(0, 7); // YYYY-MM
            months.add(month);
        });

        // 添加当前月份
        const today = new Date();
        const currentMonth = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0');
        months.add(currentMonth);

        // 转换为数组并排序
        const sortedMonths = Array.from(months).sort((a, b) => b.localeCompare(a));

        // 添加选项
        sortedMonths.forEach(month => {
            const option = document.createElement('option');
            option.value = month;
            const [year, monthNum] = month.split('-');
            option.textContent = `${year}年${monthNum}月`;
            select.appendChild(option);
        });
    }

    // 显示记录
    function displayRecords() {
        const select = document.getElementById('records-month');
        const selectedMonth = select.value;
        const recordsList = document.getElementById('records-list');

        // 从LocalStorage获取数据
        const dailyData = JSON.parse(localStorage.getItem('dailyData') || '{}');

        // 筛选指定月份的记录
        const monthRecords = {};
        Object.keys(dailyData).forEach(dateKey => {
            if (dateKey.startsWith(selectedMonth)) {
                monthRecords[dateKey] = dailyData[dateKey];
            }
        });

        // 清空记录列表
        recordsList.innerHTML = '';

        // 没有记录时显示提示
        if (Object.keys(monthRecords).length === 0) {
            const noRecords = document.createElement('div');
            noRecords.className = 'no-records';
            noRecords.textContent = '该月份暂无记录';
            recordsList.appendChild(noRecords);
            return;
        }

        // 按日期排序（从新到旧）
        const sortedDates = Object.keys(monthRecords).sort((a, b) => b.localeCompare(a));

        // 生成记录列表
        sortedDates.forEach(dateKey => {
            const data = monthRecords[dateKey];
            const recordItem = document.createElement('div');
            recordItem.className = 'record-item';

            // 格式化日期显示
            const [year, month, day] = dateKey.split('-');
            const formattedDate = `${year}年${month}月${day}日`;

            // 构建记录内容
            let recordContent = `
                <div class="record-date">${formattedDate}</div>
            `;

            // 作息时间
            if (data.wakeUpTime || data.sleepTime) {
                recordContent += `
                    <div class="record-section">
                        <h4>作息时间</h4>
                        <p>起床: ${data.wakeUpTime || '未记录'}</p>
                        <p>睡觉: ${data.sleepTime || '未记录'}</p>
                    </div>
                `;
            }

            // 心情记录
            if (data.moodRecords && data.moodRecords.length > 0) {
                recordContent += `
                    <div class="record-section">
                        <h4>心情记录</h4>
                        <ul>
                `;
                data.moodRecords.forEach(record => {
                    recordContent += `
                            <li>${record.time}: ${record.moods.join('、')} ${record.note ? '- ' + record.note : ''}</li>
                    `;
                });
                recordContent += `
                        </ul>
                    </div>
                `;
            } else if (data.mood) {
                // 兼容旧格式的心情记录
                recordContent += `
                    <div class="record-section">
                        <h4>心情记录</h4>
                        <p>${data.mood}</p>
                    </div>
                `;
            }

            // 吃喝记录
            if (data.breakfast || data.lunch || data.dinner || data.snacks) {
                recordContent += `
                    <div class="record-section">
                        <h4>吃喝记录</h4>
                        <p>早餐: ${data.breakfast || '未记录'}</p>
                        <p>午餐: ${data.lunch || '未记录'}</p>
                        <p>晚餐: ${data.dinner || '未记录'}</p>
                        <p>零食: ${data.snacks || '未记录'}</p>
                    </div>
                `;
            }

            // 不舒服记录
            if (data.discomfort === 'yes' && data.discomfortType) {
                recordContent += `
                    <div class="record-section">
                        <h4>身体不适</h4>
                `;
                if (typeof data.discomfortType === 'object' && !Array.isArray(data.discomfortType)) {
                    // 新格式：对象，包含严重程度
                    Object.entries(data.discomfortType).forEach(([type, severity]) => {
                        recordContent += `
                            <p>${type}: ${severity}</p>
                        `;
                    });
                } else {
                    // 旧格式：数组
                    const discomfortTypes = Array.isArray(data.discomfortType) ? data.discomfortType : [data.discomfortType];
                    recordContent += `
                        <p>${discomfortTypes.join('、')}</p>
                    `;
                }
                if (data.discomfortOther) {
                    recordContent += `
                        <p>其他原因: ${data.discomfortOther}</p>
                    `;
                }
                recordContent += `
                    </div>
                `;
            }

            // 药物记录
            if (data.medicine === 'yes' && data.medicineType) {
                recordContent += `
                    <div class="record-section">
                        <h4>药物记录</h4>
                        <p>药物类型: ${Array.isArray(data.medicineType) ? data.medicineType.join('、') : data.medicineType}</p>
                `;
                if (data.medicineOther) {
                    recordContent += `
                        <p>其他药物: ${data.medicineOther}</p>
                    `;
                }
                recordContent += `
                    </div>
                `;
            }

            recordItem.innerHTML = recordContent;
            recordsList.appendChild(recordItem);
        });
    }

    // 分析数据按钮点击事件
    document.getElementById('analyze-data').addEventListener('click', () => {
        toggleAnalyzeView(true);
    });

    // 关闭分析按钮点击事件
    document.getElementById('close-analyze').addEventListener('click', () => {
        toggleAnalyzeView(false);
    });

    // 运行分析按钮点击事件
    document.getElementById('run-analysis').addEventListener('click', runAnalysis);

    // 切换分析界面显示/隐藏
    function toggleAnalyzeView(show) {
        const analyzeView = document.getElementById('analyze-view');
        const calendarGrid = document.getElementById('calendar-grid');
        const dayDetails = document.getElementById('day-details');
        const recordsView = document.getElementById('records-view');

        if (show) {
            analyzeView.style.display = 'block';
            calendarGrid.style.display = 'none';
            dayDetails.style.display = 'none';
            recordsView.style.display = 'none';
        } else {
            analyzeView.style.display = 'none';
            calendarGrid.style.display = 'grid';
            dayDetails.style.display = 'block';
        }
    }

    // 运行分析
    function runAnalysis() {
        const period = parseInt(document.getElementById('analyze-period').value);
        const resultsContainer = document.getElementById('analyze-results');
        const deepseekApi = document.getElementById('deepseek-api').value;
        const deepseekApiKey = document.getElementById('deepseek-api-key').value;

        // 清空结果容器
        resultsContainer.innerHTML = '';

        // 显示加载状态
        const loadingCard = document.createElement('div');
        loadingCard.className = 'analyze-card';
        loadingCard.innerHTML = `
            <h3>分析中...</h3>
            <p>正在与DeepSeek模型分析您的健康数据，请稍候...</p>
        `;
        resultsContainer.appendChild(loadingCard);

        // 从LocalStorage获取数据
        const dailyData = JSON.parse(localStorage.getItem('dailyData') || '{}');

        // 计算分析开始日期
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - period);

        // 筛选指定时间范围内的记录
        const filteredData = {};
        Object.keys(dailyData).forEach(dateKey => {
            const recordDate = new Date(dateKey);
            if (recordDate >= startDate && recordDate <= endDate) {
                filteredData[dateKey] = dailyData[dateKey];
            }
        });

        // 没有数据时显示提示
        if (Object.keys(filteredData).length === 0) {
            resultsContainer.innerHTML = '';
            const noData = document.createElement('div');
            noData.className = 'no-data';
            noData.textContent = '所选时间段内暂无足够的数据进行分析';
            resultsContainer.appendChild(noData);
            return;
        }

        // 调用DeepSeek API进行分析
        analyzeWithDeepSeek(filteredData, deepseekApi, deepseekApiKey, resultsContainer);
    }

    // 使用DeepSeek进行分析
    async function analyzeWithDeepSeek(filteredData, deepseekApi, deepseekApiKey, resultsContainer) {
        try {
            // 准备数据
            const formattedData = formatDataForDeepSeek(filteredData);

            // 构建提示词
            const prompt = `
你是一位健康分析专家，请根据以下历史记录分析当身体不舒服时，与前几天饮食、心情、睡眠时间的关联度。

历史记录：
${formattedData}

请分析：
1. 当身体出现不舒服时，前几天的饮食、心情、睡眠时间有什么共同特点
2. 什么因素可能影响了身体不舒服
3. 基于分析结果，提供一些改善建议

请以专业、友好的语言回答，提供具体的分析和建议。
`;

            // 构建API请求体
            const requestBody = {
                model: "deepseek-chat",
                messages: [
                    {
                        role: "system",
                        content: "你是一位专业的健康分析专家，擅长分析健康数据并提供科学的建议。"
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 2000
            };

            // 发送API请求
            const response = await fetch(deepseekApi, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${deepseekApiKey}`
                },
                body: JSON.stringify(requestBody)
            });

            // 检查响应状态
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || `API请求失败，状态码：${response.status}`);
            }

            // 解析响应
            const data = await response.json();
            const analysisResult = data.choices[0].message.content;

            // 显示分析结果
            displayDeepSeekResults(analysisResult, resultsContainer);

        } catch (error) {
            console.error('分析失败:', error);
            resultsContainer.innerHTML = '';
            const errorCard = document.createElement('div');
            errorCard.className = 'analyze-card';
            errorCard.innerHTML = `
                <h3>分析失败</h3>
                <p>与DeepSeek模型通信时发生错误，请检查API配置并重试。</p>
                <p>错误信息：${error.message}</p>
            `;
            resultsContainer.appendChild(errorCard);
        }
    }

    // 格式化数据供DeepSeek分析
    function formatDataForDeepSeek(data) {
        let formatted = '';

        // 按日期排序
        const sortedDates = Object.keys(data).sort();

        sortedDates.forEach(date => {
            const record = data[date];
            formatted += `日期: ${date}\n`;

            // 作息时间
            if (record.wakeUpTime || record.sleepTime) {
                formatted += `  作息时间: 起床 ${record.wakeUpTime || '未记录'}, 睡觉 ${record.sleepTime || '未记录'}\n`;
            }

            // 心情记录
            if (record.moodRecords && record.moodRecords.length > 0) {
                formatted += `  心情: ${record.moodRecords.map(m => `${m.time}: ${m.moods.join(', ')}${m.note ? ' - ' + m.note : ''}`).join('; ')}\n`;
            }

            // 吃喝
            if (record.breakfast || record.lunch || record.dinner || record.snacks) {
                formatted += `  饮食: 早餐 ${record.breakfast || '未记录'}, 午餐 ${record.lunch || '未记录'}, 晚餐 ${record.dinner || '未记录'}, 零食 ${record.snacks || '未记录'}\n`;
            }

            // 不舒服
            if (record.discomfort === 'yes') {
                formatted += `  不舒服: 是\n`;
                if (record.discomfortType) {
                    if (typeof record.discomfortType === 'object' && !Array.isArray(record.discomfortType)) {
                        Object.entries(record.discomfortType).forEach(([type, severity]) => {
                            formatted += `    - ${type}: ${severity}\n`;
                        });
                    } else {
                        const types = Array.isArray(record.discomfortType) ? record.discomfortType : [record.discomfortType];
                        types.forEach(type => {
                            formatted += `    - ${type}\n`;
                        });
                    }
                }
                if (record.discomfortOther) {
                    formatted += `    其他: ${record.discomfortOther}\n`;
                }
            } else {
                formatted += `  不舒服: 否\n`;
            }

            // 药物
            if (record.medicine === 'yes') {
                formatted += `  药物: 是\n`;
                if (record.medicineType) {
                    const types = Array.isArray(record.medicineType) ? record.medicineType : [record.medicineType];
                    formatted += `    - ${types.join(', ')}\n`;
                }
                if (record.medicineOther) {
                    formatted += `    其他: ${record.medicineOther}\n`;
                }
            } else {
                formatted += `  药物: 否\n`;
            }

            formatted += '\n';
        });

        return formatted;
    }

    // 显示DeepSeek分析结果
    function displayDeepSeekResults(response, resultsContainer) {
        resultsContainer.innerHTML = '';

        // 解析Markdown响应
        const sections = response.split('\n\n');

        sections.forEach(section => {
            if (section.trim() === '') return;

            const card = document.createElement('div');
            card.className = 'analyze-card';

            // 处理标题和内容
            let html = section
                .replace(/^# (.*)$/gm, '<h3>$1</h3>')
                .replace(/^## (.*)$/gm, '<h4>$1</h4>')
                .replace(/^- (.*)$/gm, '<li>$1</li>')
                .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');

            card.innerHTML = html;
            resultsContainer.appendChild(card);
        });
    }

    // 分析数据
    function analyzeData(data) {
        const results = {
            discomfortDays: 0,
            medicineDays: 0,
            discomfortWithMedicine: 0,
            moodAnalysis: {},
            foodAnalysis: {},
            discomfortTypes: {},
            severityAnalysis: {}
        };

        // 统计基本数据
        Object.entries(data).forEach(([date, record]) => {
            // 统计不舒服的天数
            if (record.discomfort === 'yes') {
                results.discomfortDays++;

                // 统计不舒服类型
                if (record.discomfortType) {
                    if (typeof record.discomfortType === 'object' && !Array.isArray(record.discomfortType)) {
                        Object.keys(record.discomfortType).forEach(type => {
                            results.discomfortTypes[type] = (results.discomfortTypes[type] || 0) + 1;

                            // 统计严重程度
                            const severity = record.discomfortType[type];
                            if (severity) {
                                results.severityAnalysis[severity] = (results.severityAnalysis[severity] || 0) + 1;
                            }
                        });
                    } else {
                        const types = Array.isArray(record.discomfortType) ? record.discomfortType : [record.discomfortType];
                        types.forEach(type => {
                            results.discomfortTypes[type] = (results.discomfortTypes[type] || 0) + 1;
                        });
                    }
                }
            }

            // 统计涂药的天数
            if (record.medicine === 'yes') {
                results.medicineDays++;

                // 统计不舒服且涂药的天数
                if (record.discomfort === 'yes') {
                    results.discomfortWithMedicine++;
                }
            }

            // 分析心情
            if (record.moodRecords && record.moodRecords.length > 0) {
                record.moodRecords.forEach(moodRecord => {
                    moodRecord.moods.forEach(mood => {
                        results.moodAnalysis[mood] = (results.moodAnalysis[mood] || 0) + 1;
                    });
                });
            }

            // 分析吃喝
            const foods = [
                record.breakfast || '',
                record.lunch || '',
                record.dinner || '',
                record.snacks || ''
            ].join(', ');

            // 简单分析常见食物类别
            const foodCategories = {
                '海鲜': ['海鲜', '鱼', '虾', '蟹', '贝壳'],
                '肉': ['肉', '牛肉', '猪肉', '鸡肉', '羊肉'],
                '蔬菜': ['蔬菜', '青菜', '白菜', '菠菜', '胡萝卜'],
                '饮料': ['饮料', '水', '茶', '咖啡', '果汁'],
                '奶': ['奶', '牛奶', '酸奶', '奶酪'],
                '蛋': ['蛋', '鸡蛋', '鸭蛋', '鹅蛋']
            };

            Object.entries(foodCategories).forEach(([category, keywords]) => {
                if (keywords.some(keyword => foods.includes(keyword))) {
                    results.foodAnalysis[category] = (results.foodAnalysis[category] || 0) + 1;
                }
            });
        });

        return results;
    }

    // 生成分析结果
    function generateAnalysisResults(results, container, filteredData) {
        // 总体分析卡片
        const overviewCard = document.createElement('div');
        overviewCard.className = 'analyze-card';
        // 计算总记录天数
        const totalDays = Object.keys(filteredData).length;

        overviewCard.innerHTML = `
            <h3>总体分析</h3>
            <p>分析周期内总记录天数: ${totalDays}</p>
            <p>不舒服的天数: ${results.discomfortDays}</p>
            <p>涂药的天数: ${results.medicineDays}</p>
            <p>不舒服且涂药的天数: ${results.discomfortWithMedicine}</p>
            <div class="analyze-insight">
                <h4>洞察</h4>
                <p>${getOverviewInsight(results)}</p>
            </div>
        `;
        container.appendChild(overviewCard);

        // 不舒服类型分析卡片
        const discomfortCard = document.createElement('div');
        discomfortCard.className = 'analyze-card';

        let discomfortContent = `
            <h3>不舒服类型分析</h3>
        `;

        if (Object.keys(results.discomfortTypes).length > 0) {
            discomfortContent += '<ul>';
            Object.entries(results.discomfortTypes)
                .sort((a, b) => b[1] - a[1])
                .forEach(([type, count]) => {
                    discomfortContent += `<li>${type}: ${count}天</li>`;
                });
            discomfortContent += '</ul>';
        } else {
            discomfortContent += '<p>无不舒服记录</p>';
        }

        discomfortCard.innerHTML = discomfortContent;
        container.appendChild(discomfortCard);

        // 严重程度分析卡片
        const severityCard = document.createElement('div');
        severityCard.className = 'analyze-card';

        let severityContent = `
            <h3>严重程度分析</h3>
        `;

        if (Object.keys(results.severityAnalysis).length > 0) {
            severityContent += '<ul>';
            Object.entries(results.severityAnalysis)
                .forEach(([severity, count]) => {
                    severityContent += `<li>${severity}: ${count}次</li>`;
                });
            severityContent += '</ul>';
        } else {
            severityContent += '<p>无严重程度记录</p>';
        }

        severityCard.innerHTML = severityContent;
        container.appendChild(severityCard);

        // 心情分析卡片
        const moodCard = document.createElement('div');
        moodCard.className = 'analyze-card';

        let moodContent = `
            <h3>心情分析</h3>
        `;

        if (Object.keys(results.moodAnalysis).length > 0) {
            moodContent += '<ul>';
            Object.entries(results.moodAnalysis)
                .sort((a, b) => b[1] - a[1])
                .forEach(([mood, count]) => {
                    moodContent += `<li>${mood}: ${count}次</li>`;
                });
            moodContent += '</ul>';
        } else {
            moodContent += '<p>无心情记录</p>';
        }

        moodCard.innerHTML = moodContent;
        container.appendChild(moodCard);

        // 饮食分析卡片
        const foodCard = document.createElement('div');
        foodCard.className = 'analyze-card';

        let foodContent = `
            <h3>饮食分析</h3>
        `;

        if (Object.keys(results.foodAnalysis).length > 0) {
            foodContent += '<ul>';
            Object.entries(results.foodAnalysis)
                .sort((a, b) => b[1] - a[1])
                .forEach(([food, count]) => {
                    foodContent += `<li>${food}: ${count}天</li>`;
                });
            foodContent += '</ul>';
        } else {
            foodContent += '<p>无饮食记录</p>';
        }

        foodCard.innerHTML = foodContent;
        container.appendChild(foodCard);

        // 综合分析卡片
        const comprehensiveCard = document.createElement('div');
        comprehensiveCard.className = 'analyze-card';
        comprehensiveCard.innerHTML = `
            <h3>综合分析</h3>
            <div class="analyze-insight">
                <h4>涂药与不舒服的关系</h4>
                <p>${getMedicineInsight(results)}</p>
            </div>
            <div class="analyze-insight">
                <h4>饮食与不舒服的关系</h4>
                <p>${getFoodInsight(results)}</p>
            </div>
            <div class="analyze-insight">
                <h4>心情与不舒服的关系</h4>
                <p>${getMoodInsight(results)}</p>
            </div>
        `;
        container.appendChild(comprehensiveCard);
    }

    // 获取总体洞察
    function getOverviewInsight(results) {
        if (results.discomfortDays === 0) {
            return '分析周期内没有不舒服的记录，继续保持良好的状态！';
        }

        if (results.discomfortWithMedicine === 0) {
            return '有不舒服的记录，但没有涂药记录，建议咨询医生。';
        }

        const medicineRate = (results.discomfortWithMedicine / results.discomfortDays * 100).toFixed(1);
        return `在不舒服的 ${results.discomfortDays} 天中，有 ${results.discomfortWithMedicine} 天使用了药物，使用率为 ${medicineRate}%。`;
    }

    // 获取药物洞察
    function getMedicineInsight(results) {
        if (results.discomfortDays === 0) {
            return '无不舒服记录，无法分析药物使用情况。';
        }

        const medicineRate = (results.discomfortWithMedicine / results.discomfortDays * 100).toFixed(1);

        if (medicineRate >= 80) {
            return '您在大部分不舒服的日子都使用了药物，建议关注身体状况，如有需要咨询医生。';
        } else if (medicineRate >= 50) {
            return '您在一半以上的不舒服日子使用了药物，药物使用频率适中。';
        } else {
            return '您在较少的不舒服日子使用了药物，如有持续不适，建议咨询医生。';
        }
    }

    // 获取饮食洞察
    function getFoodInsight(results) {
        if (Object.keys(results.foodAnalysis).length === 0) {
            return '无饮食记录，无法分析饮食与不舒服的关系。';
        }

        const commonFoods = Object.entries(results.foodAnalysis)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([food, count]) => food)
            .join('、');

        return `您在分析周期内经常食用 ${commonFoods} 等食物，保持均衡饮食有助于维持身体健康。`;
    }

    // 获取心情洞察
    function getMoodInsight(results) {
        if (Object.keys(results.moodAnalysis).length === 0) {
            return '无心情记录，无法分析心情与不舒服的关系。';
        }

        const happyMoods = ['开心', '快乐', '兴奋', '愉悦'];
        const sadMoods = ['难过', '伤心', '沮丧', '愤怒'];

        let happyCount = 0;
        let sadCount = 0;

        Object.entries(results.moodAnalysis).forEach(([mood, count]) => {
            if (happyMoods.includes(mood)) {
                happyCount += count;
            } else if (sadMoods.includes(mood)) {
                sadCount += count;
            }
        });

        if (happyCount > sadCount) {
            return '您在分析周期内的心情整体较好，积极的情绪有助于身体恢复。';
        } else if (sadCount > happyCount) {
            return '您在分析周期内的心情可能受到身体不适的影响，建议保持积极心态，适当放松。';
        } else {
            return '您在分析周期内的心情较为平稳，保持良好的心态对身体健康有益。';
        }
    }

    // 初始选择今天
    const today = new Date();
    selectDay(today.getDate(), today);
}

// 初始化应用
initCalendar();

// 添加一些朋克风格的交互效果
document.addEventListener('DOMContentLoaded', function () {
    // 为所有按钮添加点击效果
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('mousedown', function () {
            this.style.transform = 'translate(2px, 2px)';
            this.style.boxShadow = '1px 1px 0 #000';
        });

        button.addEventListener('mouseup', function () {
            this.style.transform = '';
            this.style.boxShadow = '';
        });
    });

    // 为输入框添加焦点效果
    const inputs = document.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('focus', function () {
            this.style.borderColor = '#ffcc00';
            this.style.boxShadow = '0 0 10px rgba(255, 204, 0, 0.5)';
        });

        input.addEventListener('blur', function () {
            this.style.borderColor = '#ff3366';
            this.style.boxShadow = '';
        });
    });
});